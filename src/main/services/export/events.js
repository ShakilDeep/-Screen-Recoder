/**
 * Broadcasts the export-queue snapshot to every open renderer over the versioned
 * export-event channel, so the Tools page reflects live job status and progress
 * without polling. One-way, main to renderer, carrying the full job list.
 */
import { BrowserWindow } from 'electron';
import { CHANNELS } from '../../../shared/constants/ipcChannels.js';

export function broadcastExportEvent(payload) {
  for (const window of BrowserWindow.getAllWindows()) {
    if (!window.isDestroyed()) {
      window.webContents.send(CHANNELS.EXPORT_EVENT, payload);
    }
  }
}
