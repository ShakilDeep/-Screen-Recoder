/**
 * Disk-space estimation and checks for recording preparation. Pure helpers
 * estimate the bytes a recording may consume and compare against free space;
 * freeBytes reads the real filesystem via fs.statfs so preparation can refuse
 * to start when the target volume is too full.
 */
import { statfs } from 'node:fs/promises';

const DEFAULT_PREVIEW_SECONDS = 600;

export function estimateBitsPerSecond({ width, height, frameRate }) {
  const pixels = Math.max(1, (width || 1920) * (height || 1080));
  const motion = 0.07;
  return Math.round(pixels * (frameRate || 30) * motion);
}

export function estimateRequiredBytes(options, seconds = DEFAULT_PREVIEW_SECONDS) {
  const bps = estimateBitsPerSecond(options);
  return Math.round((bps * seconds) / 8);
}

export function hasEnoughSpace(freeBytes, requiredBytes) {
  return Number.isFinite(freeBytes) && freeBytes >= requiredBytes;
}

export async function freeBytes(path) {
  const stats = await statfs(path);
  return stats.bsize * stats.bavail;
}
