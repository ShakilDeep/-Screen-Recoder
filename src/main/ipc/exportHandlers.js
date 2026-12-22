/**
 * IPC handlers for the Tools export channels and the encoder query. Each
 * receives an already-validated request and delegates to the export queue,
 * dialog helpers, or encoder detector. Handlers wrap failures into the
 * contract's { ok, error } shape rather than throwing across the boundary.
 */
import { CHANNELS } from '../../shared/constants/ipcChannels.js';
import { detectVideoEncoders } from '../services/ffmpeg/encoders.js';
import { pickSources, pickDestination, probeSource } from '../services/export/dialogs.js';
import { enqueueExport, listExportJobs, cancelExport, clearExports } from '../services/export/queue.js';

export const EXPORT_HANDLERS = Object.freeze({
  [CHANNELS.SYSTEM_ENCODERS]: async () => ({ encoders: await detectVideoEncoders() }),
  [CHANNELS.EXPORT_PROBE]: async ({ path }) => {
    try {
      return { ok: true, info: await probeSource(path), error: null };
    } catch (err) {
      return { ok: false, info: null, error: err.message };
    }
  },
  [CHANNELS.EXPORT_PICK_SOURCES]: async ({ multi }) => pickSources(multi),
  [CHANNELS.EXPORT_PICK_DEST]: async ({ defaultPath, extension }) => pickDestination(defaultPath, extension),
  [CHANNELS.EXPORT_START]: async ({ spec }) => {
    try {
      return { ...enqueueExport(spec), error: null };
    } catch (err) {
      return { ok: false, job: null, error: err.message };
    }
  },
  [CHANNELS.EXPORT_LIST]: async () => listExportJobs(),
  [CHANNELS.EXPORT_CANCEL]: async ({ id }) => cancelExport(id),
  [CHANNELS.EXPORT_CLEAR]: async () => clearExports(),
});
