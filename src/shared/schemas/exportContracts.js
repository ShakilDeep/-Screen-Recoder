/**
 * Zod request/response contracts for the Tools export channels and the system
 * encoder query, keyed by channel id and merged into the main contract map so
 * every processing command is validated on request and response, both ways.
 */
import { z } from 'zod';
import { CHANNELS } from '../constants/ipcChannels.js';
import { exportSpecSchema, exportJobSchema, probeInfoSchema } from './exportShapes.js';

const jobList = z.object({ jobs: z.array(exportJobSchema) });

export const EXPORT_CONTRACTS = {
  [CHANNELS.SYSTEM_ENCODERS]: {
    request: z.object({}),
    response: z.object({ encoders: z.array(z.string()) }),
  },
  [CHANNELS.EXPORT_PROBE]: {
    request: z.object({ path: z.string().min(1) }),
    response: z.object({ ok: z.boolean(), info: probeInfoSchema.nullable(), error: z.string().nullable() }),
  },
  [CHANNELS.EXPORT_PICK_SOURCES]: {
    request: z.object({ multi: z.boolean().default(false) }),
    response: z.object({ canceled: z.boolean(), paths: z.array(z.string()) }),
  },
  [CHANNELS.EXPORT_PICK_DEST]: {
    request: z.object({ defaultPath: z.string(), extension: z.string().min(1).max(5) }),
    response: z.object({ canceled: z.boolean(), path: z.string() }),
  },
  [CHANNELS.EXPORT_START]: {
    request: z.object({ spec: exportSpecSchema }),
    response: z.object({ ok: z.boolean(), job: exportJobSchema.nullable(), error: z.string().nullable() }),
  },
  [CHANNELS.EXPORT_LIST]: {
    request: z.object({}),
    response: jobList,
  },
  [CHANNELS.EXPORT_CANCEL]: {
    request: z.object({ id: z.number().int() }),
    response: z.object({ ok: z.boolean() }),
  },
  [CHANNELS.EXPORT_CLEAR]: {
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
  },
};
