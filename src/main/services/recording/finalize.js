/**
 * Finalizes a stopped recording (spec §6.3 steps 11-15): remuxes the captured
 * temp file into the chosen container with FFmpeg, verifies the result with
 * FFprobe, generates a thumbnail, inserts the library row only on success, and
 * removes the temp file. Never reports success before verification passes.
 */
import { join, basename } from 'node:path';
import { mkdir, rm } from 'node:fs/promises';
import { app } from 'electron';
import { buildFinalizeArgs, buildThumbnailArgs } from '../ffmpeg/args.js';
import { runFfmpeg } from '../ffmpeg/ffmpegRunner.js';
import { resolveVideoEncoder } from '../ffmpeg/encoders.js';
import { isHardwareEncoder } from '../ffmpeg/encoderArgs.js';
import { probeFile } from '../ffmpeg/ffprobe.js';
import { verifyRecording } from '../ffmpeg/probeParse.js';
import { finalFileName } from './naming.js';
import { writeAtomically } from '../files/atomicOutput.js';
import { extensionFor } from '../../../shared/constants/captureModes.js';
import { insertRecording } from '../../database/repositories/recordingsRepo.js';
import { finalizeAudioRecording } from './finalizeAudio.js';

export async function finalizeRecording(session, reported) {
  if (session.options.audioOnly) return finalizeAudioRecording(session, reported);
  const { options, baseName, tempPath } = session;
  const ext = extensionFor(options.format);
  const finalPath = join(options.savePath, finalFileName(baseName, ext));

  const requireAudio = Boolean(options.audio?.system || options.audio?.mic);
  const { usedEncoder, meta } = await writeAtomically(finalPath, async (partial) => {
    const encoder = await transcode(tempPath, partial, options);
    const probed = await probeFile(partial);
    const check = verifyRecording(probed, { requireAudio });
    if (!check.valid) throw new Error(`Recording verification failed: ${check.errors.join(', ')}`);
    return { usedEncoder: encoder, meta: probed };
  });

  const thumbnailPath = await makeThumbnail(finalPath, baseName);
  const record = insertRecording({
    filePath: finalPath,
    fileName: basename(finalPath),
    mediaType: 'video',
    recordingMode: options.webcamOnly ? 'webcam' : options.screenWebcam ? 'screen-webcam' : options.mode,
    createdAt: Date.now(),
    durationMs: meta.durationMs ?? Math.round(reported.durationMs),
    width: meta.width ?? reported.width,
    height: meta.height ?? reported.height,
    frameRate: meta.frameRate ?? options.frameRate,
    videoCodec: meta.videoCodec,
    audioCodec: meta.audioCodec,
    fileSizeBytes: meta.fileSizeBytes,
    thumbnailPath,
    encoder: usedEncoder,
  });
  await rm(tempPath, { force: true });
  return record;
}

async function transcode(tempPath, finalPath, options) {
  if (options.format === 'webm') {
    await runFfmpeg(buildFinalizeArgs(tempPath, finalPath, options)).promise;
    return null;
  }
  const encoder = await resolveVideoEncoder(options.videoEncoder, options.hardwareAccel !== false);
  const args = { ...options, encoder, quality: options.videoQuality, resolution: options.resolution };
  try {
    await runFfmpeg(buildFinalizeArgs(tempPath, finalPath, args)).promise;
    return encoder;
  } catch (err) {
    if (!isHardwareEncoder(encoder)) throw err;
    await runFfmpeg(buildFinalizeArgs(tempPath, finalPath, { ...args, encoder: 'libx264' })).promise;
    return 'libx264';
  }
}

async function makeThumbnail(videoPath, baseName) {
  try {
    const dir = join(app.getPath('userData'), 'thumbnails');
    await mkdir(dir, { recursive: true });
    const out = join(dir, `${baseName}.jpg`);
    await runFfmpeg(buildThumbnailArgs(videoPath, out)).promise;
    return out;
  } catch {
    return null;
  }
}
