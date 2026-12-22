/**
 * Finalizes an audio-only recording: transcodes the captured temp file into the
 * chosen audio container (m4a/aac or webm/opus) with FFmpeg, verifies the result
 * has a real audio stream and plausible duration via FFprobe (no video required),
 * and inserts an 'audio' library row only on success. Never reports success early.
 */
import { join, basename } from 'node:path';
import { rm } from 'node:fs/promises';
import { buildAudioFinalizeArgs } from '../ffmpeg/args.js';
import { runFfmpeg } from '../ffmpeg/ffmpegRunner.js';
import { probeFile } from '../ffmpeg/ffprobe.js';
import { verifyRecording } from '../ffmpeg/probeParse.js';
import { finalFileName } from './naming.js';
import { writeAtomically } from '../files/atomicOutput.js';
import { insertRecording } from '../../database/repositories/recordingsRepo.js';

export async function finalizeAudioRecording(session, reported) {
  const { options, baseName, tempPath } = session;
  const ext = options.audioFormat === 'webm' ? 'webm' : 'm4a';
  const finalPath = join(options.savePath, finalFileName(baseName, ext));

  const meta = await writeAtomically(finalPath, async (partial) => {
    await runFfmpeg(buildAudioFinalizeArgs(tempPath, partial, options)).promise;
    const probed = await probeFile(partial);
    const check = verifyRecording(probed, { requireAudio: true, requireVideo: false });
    if (!check.valid) throw new Error(`Audio verification failed: ${check.errors.join(', ')}`);
    return probed;
  });

  const record = insertRecording({
    filePath: finalPath,
    fileName: basename(finalPath),
    mediaType: 'audio',
    recordingMode: 'audio',
    createdAt: Date.now(),
    durationMs: meta.durationMs ?? Math.round(reported.durationMs),
    width: null,
    height: null,
    frameRate: null,
    videoCodec: null,
    audioCodec: meta.audioCodec,
    fileSizeBytes: meta.fileSizeBytes,
    thumbnailPath: null,
  });
  await rm(tempPath, { force: true });
  return record;
}
