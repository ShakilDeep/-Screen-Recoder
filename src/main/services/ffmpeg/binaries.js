/**
 * Resolves absolute paths to the bundled FFmpeg and FFprobe binaries. In a
 * packaged build they live beside the app in resources/ffmpeg; in development
 * they resolve from the project folder. Existence is checked so a missing
 * binary fails with a clear, actionable error instead of a cryptic spawn crash.
 */
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { app } from 'electron';

const EXE = process.platform === 'win32' ? '.exe' : '';
const ENV_OVERRIDE = { ffmpeg: 'SHAKIL_FFMPEG', ffprobe: 'SHAKIL_FFPROBE' };

function baseDir() {
  if (app.isPackaged) {
    return join(process.resourcesPath, 'ffmpeg');
  }
  return join(app.getAppPath(), 'resources', 'ffmpeg');
}

function candidatePath(name) {
  const override = process.env[ENV_OVERRIDE[name]];
  return override && override.length > 0 ? override : join(baseDir(), `${name}${EXE}`);
}

function resolveBinary(name) {
  const path = candidatePath(name);
  if (!existsSync(path)) {
    throw new Error(
      `${name} binary not found at ${path}. Place the FFmpeg build under resources/ffmpeg (see docs/release-checklist.md) or set ${ENV_OVERRIDE[name]}.`,
    );
  }
  return path;
}

export function getFfmpegPath() {
  return resolveBinary('ffmpeg');
}

export function getFfprobePath() {
  return resolveBinary('ffprobe');
}

export function binariesAvailable() {
  try {
    return existsSync(candidatePath('ffmpeg')) && existsSync(candidatePath('ffprobe'));
  } catch {
    return false;
  }
}
