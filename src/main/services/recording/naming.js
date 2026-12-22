/**
 * Pure helpers for session identity and safe file naming. Generates a unique
 * session id, a timestamped human base name, and sanitized temp/final file
 * names, keeping all path construction free of user-controlled unsafe characters.
 */
const MODE_LABEL = {
  fullscreen: 'Screen', display: 'Display', window: 'Window', region: 'Region',
  audio: 'Audio', webcam: 'Webcam', 'screen-webcam': 'Screen_Webcam',
  screenshot: 'Screenshot',
};

export function generateSessionId(now = Date.now(), rand = Math.random) {
  const suffix = Math.floor(rand() * 0xffffff)
    .toString(16)
    .padStart(6, '0');
  return `rec_${now.toString(36)}_${suffix}`;
}

export function timestampStamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const d = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const t = `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
  return `${d}_${t}`;
}

export function sanitizeFileName(name) {
  return String(name)
    .replace(/[\\/:*?"<>|\0]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 120);
}

export function buildBaseName(mode, date = new Date()) {
  const label = MODE_LABEL[mode] ?? 'Recording';
  return sanitizeFileName(`Shakil_${label}_${timestampStamp(date)}`);
}

export function tempFileName(sessionId) {
  return `${sanitizeFileName(sessionId)}.webm`;
}

export function finalFileName(baseName, extension) {
  return `${sanitizeFileName(baseName)}.${extension}`;
}
