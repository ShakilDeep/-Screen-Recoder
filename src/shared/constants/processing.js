/**
 * Processing vocabulary shared by main and renderer: export operations, their
 * target container/audio formats, resolution and quality presets, encoder ids,
 * and export-job statuses. Single source of truth so the Tools UI, the FFmpeg
 * argument builders, and the export queue agree on every option value.
 */
export const OPERATIONS = Object.freeze({
  CONVERT: 'convert',
  TRIM: 'trim',
  EXTRACT_AUDIO: 'extract-audio',
  MERGE: 'merge',
});

export const VIDEO_FORMATS = Object.freeze({
  mp4: { extension: 'mp4', container: 'mp4' },
  mkv: { extension: 'mkv', container: 'matroska' },
  webm: { extension: 'webm', container: 'webm' },
});

export const AUDIO_FORMATS = Object.freeze({
  m4a: { extension: 'm4a', codec: 'aac' },
  mp3: { extension: 'mp3', codec: 'libmp3lame' },
  wav: { extension: 'wav', codec: 'pcm_s16le' },
});

export const RESOLUTIONS = Object.freeze({
  source: { label: 'Keep source', height: 0 },
  '2160': { label: '2160p', height: 2160 },
  '1440': { label: '1440p', height: 1440 },
  '1080': { label: '1080p', height: 1080 },
  '720': { label: '720p', height: 720 },
  '480': { label: '480p', height: 480 },
});

export const QUALITIES = Object.freeze({
  high: { label: 'High', crf: 18, cq: 19 },
  medium: { label: 'Medium', crf: 23, cq: 23 },
  low: { label: 'Small file', crf: 28, cq: 28 },
});

export const VIDEO_ENCODERS = Object.freeze({
  libx264: { label: 'Software (x264)', hardware: false },
  h264_nvenc: { label: 'NVIDIA NVENC', hardware: true },
  h264_qsv: { label: 'Intel Quick Sync', hardware: true },
  h264_amf: { label: 'AMD AMF', hardware: true },
  h264_mf: { label: 'Media Foundation', hardware: true },
});

export const JOB_STATUS = Object.freeze({
  QUEUED: 'queued',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELED: 'canceled',
});

export const TERMINAL_STATUSES = Object.freeze([
  JOB_STATUS.COMPLETED,
  JOB_STATUS.FAILED,
  JOB_STATUS.CANCELED,
]);
