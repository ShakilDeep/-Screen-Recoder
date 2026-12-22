/**
 * Reusable zod shapes for the Tools export domain: the job spec the renderer
 * submits (operation, sources, destination, params), the persisted job record,
 * and the source probe info. Enumerations draw from the processing constants so
 * only real operations, formats and presets ever cross the IPC boundary.
 */
import { z } from 'zod';
import {
  OPERATIONS, VIDEO_FORMATS, AUDIO_FORMATS, RESOLUTIONS, QUALITIES, VIDEO_ENCODERS, JOB_STATUS,
} from '../constants/processing.js';

export const exportParamsSchema = z
  .object({
    format: z.enum(Object.keys(VIDEO_FORMATS)).optional(),
    audioFormat: z.enum(Object.keys(AUDIO_FORMATS)).optional(),
    resolution: z.enum(Object.keys(RESOLUTIONS)).optional(),
    quality: z.enum(Object.keys(QUALITIES)).optional(),
    startSec: z.number().nonnegative().optional(),
    endSec: z.number().nonnegative().optional(),
  })
  .default({});

export const exportSpecSchema = z.object({
  operation: z.enum(Object.values(OPERATIONS)),
  sources: z.array(z.string().min(1)).min(1),
  destinationPath: z.string().min(1),
  format: z.enum(Object.keys(VIDEO_FORMATS)).optional(),
  params: exportParamsSchema,
  encoderPref: z.enum(['auto', ...Object.keys(VIDEO_ENCODERS)]).default('auto'),
  hardwareAccel: z.boolean().default(true),
});

export const exportJobSchema = z.object({
  id: z.number().int(),
  sourcePath: z.string(),
  destinationPath: z.string(),
  format: z.string().nullable(),
  operation: z.string().nullable(),
  status: z.enum(Object.values(JOB_STATUS)),
  progress: z.number(),
  createdAt: z.number().int(),
  completedAt: z.number().int().nullable(),
  errorMessage: z.string().nullable(),
});

export const probeInfoSchema = z.object({
  durationMs: z.number().nonnegative(),
  width: z.number().nonnegative(),
  height: z.number().nonnegative(),
  hasAudio: z.boolean(),
  hasVideo: z.boolean(),
});
