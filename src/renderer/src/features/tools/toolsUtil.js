/**
 * Pure helpers for the Tools export UI: parse a user timecode (seconds, MM:SS or
 * HH:MM:SS) to seconds and format seconds back, derive a suggested output file
 * name from a source path, and turn a processing-constant map into select
 * option pairs. Kept framework-free so they are unit-testable.
 */
export function parseTimecode(text) {
  const value = String(text ?? '').trim();
  if (value === '') return 0;
  if (/^\d+(\.\d+)?$/.test(value)) return Number(value);
  const parts = value.split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

export function formatTimecode(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const pad = (n) => String(n).padStart(2, '0');
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export function baseNameOf(path) {
  const name = String(path ?? '').split(/[\\/]/).pop() || 'output';
  return name.replace(/\.[^.]+$/, '');
}

export function suggestOutputName(sourcePath, suffix, extension) {
  return `${baseNameOf(sourcePath)}_${suffix}.${extension}`;
}

export function toOptions(map) {
  return Object.entries(map).map(([value, meta]) => [value, meta.label ?? value.toUpperCase()]);
}
