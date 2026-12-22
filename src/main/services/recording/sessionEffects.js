/**
 * Side effects around an active recording session: the real-time timer tick
 * broadcast, the floating control panel window, and global hotkeys. Keeps these
 * OS/UI concerns out of the manager's state logic. The ticker emits true elapsed
 * capture time; hotkeys forward actions to the capturing renderer via broadcast.
 */
import { broadcastEvent } from './broadcast.js';
import { openControlPanel, closeControlPanel } from '../../windows/controlPanel.js';
import { registerRecordingHotkeys, unregisterRecordingHotkeys } from '../hotkeys.js';
import { killAllFfmpeg } from '../ffmpeg/ffmpegRunner.js';
import { startDiskWatch, stopDiskWatch } from './diskWatch.js';

let ticker = null;

export function startTicker(getElapsedMs) {
  stopTicker();
  ticker = setInterval(() => {
    broadcastEvent({ type: 'tick', elapsedMs: getElapsedMs() });
  }, 250);
}

export function stopTicker() {
  if (ticker) clearInterval(ticker);
  ticker = null;
}

export function beginEffects(watchedPaths) {
  openControlPanel();
  startDiskWatch(watchedPaths);
  registerRecordingHotkeys({
    onToggleStop: () => broadcastEvent({ type: 'action', action: 'stop' }),
    onTogglePause: () => broadcastEvent({ type: 'action', action: 'toggle-pause' }),
  });
}

export function endEffects() {
  stopTicker();
  stopDiskWatch();
  unregisterRecordingHotkeys();
  closeControlPanel();
}

export function shutdownEffects() {
  endEffects();
  killAllFfmpeg();
}
