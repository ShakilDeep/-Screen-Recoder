/**
 * Zod request/response contracts for the capture, recording, and library IPC
 * channels, keyed by channel id. Merged into the main contract map so every
 * recording command is validated on request and response, both directions.
 */
import { z } from 'zod';
import { CHANNELS } from '../constants/ipcChannels.js';
import { STATES } from '../constants/recordingStates.js';
import {
  optionsSchema, sourceSchema, recordingSchema, regionSchema,
  screenshotOptionsSchema, screenshotSchema, libraryItemSchema, recoverableSchema,
} from './recordingShapes.js';

const stateEnum = z.enum(Object.values(STATES));
const ok = z.object({ ok: z.literal(true), state: stateEnum });

export const RECORDING_CONTRACTS = {
  [CHANNELS.CAPTURE_LIST_SOURCES]: {
    request: z.object({}),
    response: z.object({ displays: z.array(sourceSchema), windows: z.array(sourceSchema) }),
  },
  [CHANNELS.CAPTURE_SELECT_REGION]: {
    request: z.object({ displayId: z.string().optional() }),
    response: z.object({ canceled: z.boolean(), region: regionSchema.nullable() }),
  },
  [CHANNELS.CAPTURE_REGION_RESULT]: {
    request: z.object({ region: regionSchema.nullable() }),
    response: z.object({ ok: z.boolean() }),
  },
  [CHANNELS.RECORDING_PREPARE]: {
    request: z.object({ options: optionsSchema }),
    response: z.object({
      ok: z.boolean(),
      sessionId: z.string(),
      tempPath: z.string(),
      error: z.string().nullable(),
    }),
  },
  [CHANNELS.RECORDING_STARTED]: { request: z.object({ sessionId: z.string() }), response: ok },
  [CHANNELS.RECORDING_CHUNK]: {
    request: z.object({ sessionId: z.string(), chunk: z.instanceof(Uint8Array) }),
    response: z.object({ ok: z.boolean(), bytes: z.number().int().nonnegative() }),
  },
  [CHANNELS.RECORDING_PAUSE]: { request: z.object({ sessionId: z.string() }), response: ok },
  [CHANNELS.RECORDING_RESUME]: { request: z.object({ sessionId: z.string() }), response: ok },
  [CHANNELS.RECORDING_STOP]: { request: z.object({ sessionId: z.string() }), response: ok },
  [CHANNELS.RECORDING_FINALIZE]: {
    request: z.object({
      sessionId: z.string(),
      durationMs: z.number().nonnegative(),
      width: z.number().int().nonnegative(),
      height: z.number().int().nonnegative(),
    }),
    response: z.object({
      ok: z.boolean(),
      recording: recordingSchema.nullable(),
      error: z.string().nullable(),
    }),
  },
  [CHANNELS.RECORDING_CANCEL]: {
    request: z.object({ sessionId: z.string() }),
    response: z.object({ ok: z.boolean() }),
  },
  [CHANNELS.RECORDING_ACTION]: {
    request: z.object({ action: z.enum(['stop', 'toggle-pause', 'toggle-mic']) }),
    response: z.object({ ok: z.boolean() }),
  },
  [CHANNELS.RECORDING_ABANDON]: { request: z.object({ sessionId: z.string() }), response: ok },
  [CHANNELS.RECORDING_STATUS]: {
    request: z.object({}),
    response: z.object({
      state: stateEnum,
      sessionId: z.string().nullable(),
      elapsedMs: z.number().int().nonnegative(),
    }),
  },
  [CHANNELS.LIBRARY_LIST]: {
    request: z.object({ mediaType: z.string().optional() }),
    response: z.object({ items: z.array(recordingSchema) }),
  },
  [CHANNELS.LIBRARY_ITEMS]: {
    request: z.object({}),
    response: z.object({ items: z.array(libraryItemSchema) }),
  },
  [CHANNELS.LIBRARY_RENAME]: {
    request: z.object({
      kind: z.enum(['video', 'audio', 'screenshot']),
      id: z.number().int(),
      name: z.string().min(1).max(200),
    }),
    response: z.object({ ok: z.boolean(), error: z.string().nullable() }),
  },
  [CHANNELS.LIBRARY_DELETE]: {
    request: z.object({
      kind: z.enum(['video', 'audio', 'screenshot']),
      id: z.number().int(),
      deleteFile: z.boolean(),
    }),
    response: z.object({ ok: z.boolean(), error: z.string().nullable() }),
  },
  [CHANNELS.LIBRARY_REVEAL]: {
    request: z.object({ path: z.string().min(1) }),
    response: z.object({ ok: z.boolean() }),
  },
  [CHANNELS.LIBRARY_RECOVERABLE]: {
    request: z.object({}),
    response: z.object({ items: z.array(recoverableSchema) }),
  },
  [CHANNELS.LIBRARY_RECOVER]: {
    request: z.object({ sessionId: z.string().min(1) }),
    response: z.object({
      ok: z.boolean(),
      recording: recordingSchema.nullable(),
      error: z.string().nullable(),
    }),
  },
  [CHANNELS.LIBRARY_DISCARD]: {
    request: z.object({ sessionId: z.string().min(1) }),
    response: z.object({ ok: z.boolean() }),
  },
  [CHANNELS.SCREENSHOT_CAPTURE]: {
    request: z.object({ options: screenshotOptionsSchema }),
    response: z.object({
      ok: z.boolean(),
      screenshot: screenshotSchema.nullable(),
      copiedToClipboard: z.boolean(),
      error: z.string().nullable(),
    }),
  },
};
