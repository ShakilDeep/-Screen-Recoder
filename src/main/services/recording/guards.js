/**
 * Protects a live recording from events outside its control: system sleep
 * pauses it, closing the main window saves it first, and a crashed renderer
 * releases the session while keeping the partial capture for recovery.
 */
import { powerMonitor } from 'electron';
import { STATES } from '../../../shared/constants/recordingStates.js';
import { getStatus, abandon } from './manager.js';
import { broadcastEvent } from './broadcast.js';

const LIVE = [STATES.RECORDING, STATES.PAUSED, STATES.STOPPING, STATES.FINALIZING];
const CLOSE_TIMEOUT_MS = 120000;

const isLive = () => LIVE.includes(getStatus().state);

export function watchPowerEvents() {
  powerMonitor.on('suspend', () => {
    if (getStatus().state === STATES.RECORDING) broadcastEvent({ type: 'action', action: 'pause' });
  });
}

export function guardRecordingWindow(window) {
  let closing = false;
  window.on('close', (event) => {
    if (!isLive()) return;
    event.preventDefault();
    if (closing) return;
    closing = true;
    broadcastEvent({ type: 'action', action: 'stop' });
    const deadline = Date.now() + CLOSE_TIMEOUT_MS;
    const wait = setInterval(() => {
      if (isLive() && Date.now() < deadline) return;
      clearInterval(wait);
      if (!window.isDestroyed()) window.destroy();
    }, 250);
  });
  window.webContents.on('render-process-gone', () => {
    const { sessionId } = getStatus();
    if (sessionId) abandon(sessionId).catch(() => {});
  });
}
