/**
 * Broadcasts recording lifecycle events to every open renderer (main window and
 * the floating control panel) over the versioned recording-event channel, so UI
 * surfaces stay in sync without polling. Status updates flow one-way, main to
 * renderer, carrying state, timer ticks, actions, and errors.
 */
import { BrowserWindow } from 'electron';
import { CHANNELS } from '../../../shared/constants/ipcChannels.js';

export function broadcastEvent(payload) {
  for (const window of BrowserWindow.getAllWindows()) {
    if (!window.isDestroyed()) {
      window.webContents.send(CHANNELS.RECORDING_EVENT, payload);
    }
  }
}
