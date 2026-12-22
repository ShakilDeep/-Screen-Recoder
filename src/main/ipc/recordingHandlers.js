/**
 * IPC handlers for the capture, recording, and library channels. Each receives
 * an already-validated request and delegates to a service: source enumeration,
 * region selection, the recording manager's state commands, and library reads.
 * Handlers hold no logic beyond delegation, matching the settings handler style.
 */
import { shell } from 'electron';
import { CHANNELS } from '../../shared/constants/ipcChannels.js';
import { listSources } from '../services/capture/sources.js';
import { selectRegion, resolveRegion } from '../services/capture/regionSelect.js';
import * as manager from '../services/recording/manager.js';
import { broadcastEvent } from '../services/recording/broadcast.js';
import { listRecordings } from '../database/repositories/recordingsRepo.js';
import { listLibraryItems } from '../services/library/items.js';
import { renameItem, deleteItem } from '../services/library/mutations.js';
import { listRecoverable, recoverSession, discardRecoverable } from '../services/recording/recovery.js';
import { takeScreenshot } from '../services/screenshot/index.js';

export const RECORDING_HANDLERS = Object.freeze({
  [CHANNELS.CAPTURE_LIST_SOURCES]: async () => listSources(),
  [CHANNELS.CAPTURE_SELECT_REGION]: async ({ displayId }) => selectRegion(displayId),
  [CHANNELS.CAPTURE_REGION_RESULT]: async ({ region }) => resolveRegion(region),
  [CHANNELS.RECORDING_PREPARE]: async ({ options }) => manager.prepare(options),
  [CHANNELS.RECORDING_STARTED]: async ({ sessionId }) => manager.started(sessionId),
  [CHANNELS.RECORDING_CHUNK]: async ({ sessionId, chunk }) => manager.writeChunk(sessionId, chunk),
  [CHANNELS.RECORDING_PAUSE]: async ({ sessionId }) => manager.pause(sessionId),
  [CHANNELS.RECORDING_RESUME]: async ({ sessionId }) => manager.resume(sessionId),
  [CHANNELS.RECORDING_STOP]: async ({ sessionId }) => manager.stop(sessionId),
  [CHANNELS.RECORDING_FINALIZE]: async ({ sessionId, durationMs, width, height }) =>
    manager.finalize(sessionId, { durationMs, width, height }),
  [CHANNELS.RECORDING_CANCEL]: async ({ sessionId }) => manager.cancel(sessionId),
  [CHANNELS.RECORDING_ACTION]: async ({ action }) => {
    broadcastEvent({ type: 'action', action });
    return { ok: true };
  },
  [CHANNELS.RECORDING_ABANDON]: async ({ sessionId }) => manager.abandon(sessionId),
  [CHANNELS.RECORDING_STATUS]: async () => manager.getStatus(),
  [CHANNELS.LIBRARY_LIST]: async ({ mediaType }) => ({ items: listRecordings(mediaType) }),
  [CHANNELS.LIBRARY_ITEMS]: async () => ({ items: listLibraryItems() }),
  [CHANNELS.LIBRARY_RENAME]: async ({ kind, id, name }) => {
    try {
      await renameItem(kind, id, name);
      return { ok: true, error: null };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },
  [CHANNELS.LIBRARY_DELETE]: async ({ kind, id, deleteFile }) => {
    try {
      await deleteItem(kind, id, deleteFile);
      return { ok: true, error: null };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },
  [CHANNELS.LIBRARY_REVEAL]: async ({ path }) => {
    shell.showItemInFolder(path);
    return { ok: true };
  },
  [CHANNELS.LIBRARY_RECOVERABLE]: async () => ({ items: await listRecoverable() }),
  [CHANNELS.LIBRARY_RECOVER]: async ({ sessionId }) => recoverSession(sessionId),
  [CHANNELS.LIBRARY_DISCARD]: async ({ sessionId }) => discardRecoverable(sessionId),
  [CHANNELS.SCREENSHOT_CAPTURE]: async ({ options }) => {
    try {
      return await takeScreenshot(options);
    } catch (err) {
      return { ok: false, screenshot: null, copiedToClipboard: false, error: err.message };
    }
  },
});
