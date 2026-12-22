/**
 * Pure parser for FFmpeg `-progress pipe:1` output. Each update is a block of
 * key=value lines ending with progress=continue|end. Extracts the processed
 * timestamp (from out_time / out_time_us) and the end flag, and converts a
 * timestamp against a known total duration into a real completion percentage.
 */
export function hmsToMs(hms) {
  const match = /^(-?\d+):(\d+):(\d+(?:\.\d+)?)$/.exec(String(hms).trim());
  if (!match) return null;
  const [, h, m, s] = match;
  const ms = (Number(h) * 3600 + Number(m) * 60 + Number(s)) * 1000;
  return ms < 0 ? 0 : Math.round(ms);
}

export function parseProgressChunk(text) {
  let timeMs = null;
  let done = false;
  for (const line of String(text).split('\n')) {
    const i = line.indexOf('=');
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    const value = line.slice(i + 1).trim();
    if (key === 'out_time') {
      const ms = hmsToMs(value);
      if (ms != null) timeMs = ms;
    } else if (key === 'out_time_us' && value !== 'N/A') {
      const us = Number(value);
      if (Number.isFinite(us)) timeMs = Math.max(0, Math.round(us / 1000));
    } else if (key === 'progress' && value === 'end') {
      done = true;
    }
  }
  return { timeMs, done };
}

export function computePercent(timeMs, totalMs) {
  if (!totalMs || totalMs <= 0 || timeMs == null) return 0;
  return Math.max(0, Math.min(100, Math.round((timeMs / totalMs) * 1000) / 10));
}
