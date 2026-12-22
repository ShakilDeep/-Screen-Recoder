/**
 * After a successful export, probes the produced file and inserts a library row
 * so converted/trimmed/merged clips and extracted audio appear alongside
 * recordings. Video operations store media_type video, extraction stores audio.
 * The source file is never modified or removed by this step.
 */
import { basename } from 'node:path';
import { probeFile } from '../ffmpeg/ffprobe.js';
import { insertRecording } from '../../database/repositories/recordingsRepo.js';
import { OPERATIONS } from '../../../shared/constants/processing.js';

export async function recordExportOutput({ destinationPath, operation }, encoder) {
  const meta = await probeFile(destinationPath);
  const mediaType = operation === OPERATIONS.EXTRACT_AUDIO ? 'audio' : 'video';
  return insertRecording({
    filePath: destinationPath,
    fileName: basename(destinationPath),
    mediaType,
    recordingMode: operation,
    createdAt: Date.now(),
    durationMs: meta.durationMs,
    width: meta.width,
    height: meta.height,
    frameRate: meta.frameRate,
    videoCodec: meta.videoCodec,
    audioCodec: meta.audioCodec,
    fileSizeBytes: meta.fileSizeBytes,
    encoder,
  });
}
