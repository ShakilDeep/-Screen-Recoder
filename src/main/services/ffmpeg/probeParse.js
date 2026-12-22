/**
 * Pure parser and verifier for FFprobe JSON. Normalizes the raw streams/format
 * object into recording metadata (resolution, fps, codecs, duration, size) and
 * checks it against expectations so a recording is only accepted when valid.
 */
export function parseProbe(probe) {
  const streams = Array.isArray(probe?.streams) ? probe.streams : [];
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.codec_type === 'audio');
  const format = probe?.format ?? {};
  return {
    hasVideo: Boolean(video),
    hasAudio: Boolean(audio),
    width: video ? Number(video.width) || null : null,
    height: video ? Number(video.height) || null : null,
    frameRate: video ? parseFrameRate(video.avg_frame_rate || video.r_frame_rate) : null,
    videoCodec: video?.codec_name ?? null,
    audioCodec: audio?.codec_name ?? null,
    durationMs: parseDurationMs(format.duration),
    fileSizeBytes: format.size != null ? Number(format.size) || null : null,
  };
}

export function parseFrameRate(ratio) {
  if (typeof ratio !== 'string' || !ratio.includes('/')) return null;
  const [num, den] = ratio.split('/').map(Number);
  if (!den || !Number.isFinite(num)) return null;
  return Math.round((num / den) * 100) / 100;
}

export function parseDurationMs(seconds) {
  const value = Number(seconds);
  return Number.isFinite(value) ? Math.round(value * 1000) : null;
}

export function verifyRecording(meta, { minDurationMs = 200, requireAudio = false, requireVideo = true } = {}) {
  const errors = [];
  if (requireVideo && !meta.hasVideo) errors.push('no video stream');
  if (requireVideo && (!meta.width || !meta.height)) errors.push('missing resolution');
  if (!meta.durationMs || meta.durationMs < minDurationMs) errors.push('implausible duration');
  if (!meta.fileSizeBytes || meta.fileSizeBytes <= 0) errors.push('empty output file');
  if (requireAudio && !meta.hasAudio) errors.push('no audio stream');
  return { valid: errors.length === 0, errors };
}
