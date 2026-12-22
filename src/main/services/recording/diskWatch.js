/**
 * Watches free space on the volumes a live recording writes to and asks the
 * capturing renderer to stop cleanly before the disk fills. The threshold can
 * be overridden by SHAKIL_MIN_FREE_BYTES for robustness testing.
 */
import { dirname, extname } from 'node:path';
import { freeBytes } from './diskSpace.js';
import { broadcastEvent } from './broadcast.js';

const MIN_FREE_BYTES = 500 * 1024 * 1024;
const INTERVAL_MS = 2000;

let timer = null;

export function startDiskWatch(paths = []) {
  stopDiskWatch();
  const folders = paths.map((p) => (extname(p) ? dirname(p) : p));
  timer = setInterval(async () => {
    const minimum = Number(process.env.SHAKIL_MIN_FREE_BYTES) || MIN_FREE_BYTES;
    const free = await Promise.all(folders.map((f) => freeBytes(f).catch(() => Infinity)));
    if (timer && free.some((bytes) => bytes < minimum)) {
      stopDiskWatch();
      broadcastEvent({ type: 'action', action: 'stop', reason: 'Recording stopped: the disk is almost full.' });
    }
  }, INTERVAL_MS);
}

export function stopDiskWatch() {
  if (timer) clearInterval(timer);
  timer = null;
}
