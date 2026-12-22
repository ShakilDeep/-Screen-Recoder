/**
 * Recording preparation (spec §6.2). Validates the capture selection, ensures
 * the output directory exists and is writable, checks free disk space against an
 * estimate, confirms the encoder binaries are present, and allocates a unique
 * session id plus a safe temporary output path. Throws a clear error on failure.
 */
import { join } from 'node:path';
import { mkdir, access, writeFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { isCaptureMode, CAPTURE_MODES } from '../../../shared/constants/captureModes.js';
import { binariesAvailable } from '../ffmpeg/binaries.js';
import { captureTempDir } from './tempPaths.js';
import { generateSessionId, buildBaseName, tempFileName } from './naming.js';
import { estimateRequiredBytes, freeBytes, hasEnoughSpace } from './diskSpace.js';

export async function prepareSession(options) {
  validateSelection(options);
  await ensureWritableDir(options.savePath);
  await ensureDiskSpace(options);
  if (!binariesAvailable()) {
    throw new Error('FFmpeg/FFprobe are not available. Install the bundled build under resources/ffmpeg.');
  }

  const sessionId = generateSessionId();
  const tempDir = captureTempDir();
  await mkdir(tempDir, { recursive: true });
  const session = {
    sessionId,
    baseName: buildBaseName(baseLabel(options)),
    tempPath: join(tempDir, tempFileName(sessionId)),
    options,
  };
  await writeFile(`${session.tempPath}.json`, JSON.stringify({ ...session, startedAt: Date.now() }));
  return session;
}

function baseLabel(options) {
  if (options.webcamOnly) return 'webcam';
  if (options.screenWebcam) return 'screen-webcam';
  if (options.audioOnly) return 'audio';
  return options.mode;
}

function validateSelection(options) {
  if (!options) throw new Error('Invalid recording options.');
  if (options.audioOnly) {
    if (!options.audio?.system && !options.audio?.mic) {
      throw new Error('Audio-only recording needs a system or microphone source.');
    }
    return;
  }
  if (options.webcamOnly) return;
  if (!isCaptureMode(options.mode)) {
    throw new Error('Invalid capture mode.');
  }
  if (!options.sourceId) {
    throw new Error('No capture source selected.');
  }
  if (options.mode === CAPTURE_MODES.REGION && !options.region) {
    throw new Error('Region mode requires a selected region.');
  }
}

async function ensureWritableDir(dir) {
  try {
    await mkdir(dir, { recursive: true });
    await access(dir, constants.W_OK);
  } catch {
    throw new Error(`Output folder is not writable: ${dir}`);
  }
}

async function ensureDiskSpace(options) {
  const required = estimateRequiredBytes(options);
  let free;
  try {
    free = await freeBytes(options.savePath);
  } catch {
    return;
  }
  if (!hasEnoughSpace(free, required)) {
    throw new Error('Not enough free disk space to start recording safely.');
  }
}
