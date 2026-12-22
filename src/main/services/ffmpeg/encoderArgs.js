/**
 * Pure mapping from a video-encoder id and quality preset to an FFmpeg argument
 * array. Covers the software x264 encoder and the NVENC / Quick Sync / AMF /
 * Media Foundation hardware families, so finalize and export share one encoder
 * vocabulary. Rate control is quality-based (crf / cq / qp) for consistent size.
 */
import { QUALITIES, VIDEO_ENCODERS } from '../../../shared/constants/processing.js';

export function videoEncoderArgs(encoder = 'libx264', quality = 'medium') {
  const q = QUALITIES[quality] ?? QUALITIES.medium;
  switch (encoder) {
    case 'h264_nvenc':
      return ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', String(q.cq), '-pix_fmt', 'yuv420p'];
    case 'h264_qsv':
      return ['-c:v', 'h264_qsv', '-global_quality', String(q.cq), '-pix_fmt', 'nv12'];
    case 'h264_amf':
      return ['-c:v', 'h264_amf', '-rc', 'cqp', '-qp_i', String(q.cq), '-qp_p', String(q.cq), '-pix_fmt', 'yuv420p'];
    case 'h264_mf':
      return ['-c:v', 'h264_mf', '-hw_encoding', '1', '-pix_fmt', 'yuv420p'];
    case 'libx264':
    default:
      return ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(q.crf), '-pix_fmt', 'yuv420p'];
  }
}

export function isHardwareEncoder(encoder) {
  return Boolean(VIDEO_ENCODERS[encoder]?.hardware);
}
