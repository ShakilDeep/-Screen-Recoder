/**
 * Reusable zod object shapes for the recording and capture domain: a capture
 * source, a region rectangle, the recording options the renderer submits, and a
 * finalized library record. Imported by the IPC contract map and kept pure.
 */
import { z } from 'zod';
import { CAPTURE_MODES, OUTPUT_FORMATS } from '../constants/captureModes.js';
import { RESOLUTIONS, QUALITIES, VIDEO_ENCODERS } from '../constants/processing.js';

export const regionSchema = z.object({
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const sourceSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  kind: z.enum(['screen', 'window']),
  displayId: z.string().optional(),
  width: z.number().int().nonnegative(),
  height: z.number().int().nonnegative(),
  scaleFactor: z.number().positive().optional(),
  primary: z.boolean().optional(),
  thumbnail: z.string(),
});

export const audioOptionsSchema = z
  .object({
    system: z.boolean().default(false),
    systemDeviceId: z.string().optional(),
    mic: z.boolean().default(false),
    micDeviceId: z.string().optional(),
    sampleRate: z.union([z.literal(44100), z.literal(48000)]).default(48000),
    channels: z.union([z.literal(1), z.literal(2)]).default(2),
    bitrate: z.number().int().min(32000).max(512000).default(160000),
  })
  .default({});

export const cameraOptionsSchema = z
  .object({
    deviceId: z.string().optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    frameRate: z.number().int().min(1).max(240).optional(),
  })
  .optional();

export const overlayOptionsSchema = z
  .object({
    position: z.enum(['top-left', 'top-right', 'bottom-left', 'bottom-right']).default('bottom-right'),
    sizePct: z.number().min(0.1).max(0.6).default(0.25),
  })
  .default({});

export const optionsSchema = z
  .object({
    mode: z.enum(Object.values(CAPTURE_MODES)),
    sourceId: z.string(),
    displayId: z.string().optional(),
    region: regionSchema.optional(),
    format: z.enum(Object.keys(OUTPUT_FORMATS)),
    audioOnly: z.boolean().default(false),
    audioFormat: z.enum(['m4a', 'webm']).default('m4a'),
    webcamOnly: z.boolean().default(false),
    screenWebcam: z.boolean().default(false),
    camera: cameraOptionsSchema,
    overlay: overlayOptionsSchema,
    frameRate: z.number().int().min(1).max(240),
    savePath: z.string().min(1),
    captureCursor: z.boolean(),
    countdownSeconds: z.number().int().min(0).max(10),
    resolution: z.enum(Object.keys(RESOLUTIONS)).default('source'),
    videoQuality: z.enum(Object.keys(QUALITIES)).default('medium'),
    videoEncoder: z.enum(['auto', ...Object.keys(VIDEO_ENCODERS)]).default('auto'),
    hardwareAccel: z.boolean().default(true),
    autoStopSeconds: z.number().int().min(0).max(86400).default(0),
    audio: audioOptionsSchema,
  })
  .superRefine((o, ctx) => {
    const needsScreen = !o.audioOnly && !o.webcamOnly;
    if (needsScreen && o.sourceId.length === 0) {
      ctx.addIssue({ code: 'custom', message: 'sourceId is required for screen capture' });
    }
    if (o.audioOnly && !o.audio.system && !o.audio.mic) {
      ctx.addIssue({ code: 'custom', message: 'audio-only recording needs a system or microphone source' });
    }
  });

export const screenshotModeSchema = z.enum(['fullscreen', 'display', 'window', 'region']);

export const screenshotOptionsSchema = z.object({
  mode: screenshotModeSchema,
  sourceId: z.string().optional(),
  displayId: z.string().optional(),
  region: regionSchema.optional(),
  format: z.enum(['png', 'jpg']).default('png'),
  savePath: z.string().optional(),
  toClipboard: z.boolean().default(false),
  clipboardOnly: z.boolean().default(false),
});

export const screenshotSchema = z.object({
  id: z.number().int(),
  filePath: z.string(),
  fileName: z.string(),
  createdAt: z.number().int(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  fileSizeBytes: z.number().nullable(),
});

export const libraryItemSchema = z.object({
  kind: z.enum(['video', 'audio', 'screenshot']),
  id: z.number().int(),
  filePath: z.string(),
  fileName: z.string(),
  createdAt: z.number().int(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  durationMs: z.number().nullable(),
  fileSizeBytes: z.number().nullable(),
  thumbnailPath: z.string().nullable(),
  mediaType: z.string(),
  recordingMode: z.string().nullable(),
  status: z.string(),
  encoder: z.string().nullable(),
  missing: z.boolean(),
});

export const recoverableSchema = z.object({
  sessionId: z.string(),
  baseName: z.string(),
  startedAt: z.number().int().nonnegative(),
  sizeBytes: z.number().int().nonnegative(),
});

export const recordingSchema = z.object({
  id: z.number().int(),
  filePath: z.string(),
  fileName: z.string(),
  mediaType: z.string(),
  recordingMode: z.string().nullable(),
  createdAt: z.number().int(),
  durationMs: z.number().nullable(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  frameRate: z.number().nullable(),
  videoCodec: z.string().nullable(),
  audioCodec: z.string().nullable(),
  fileSizeBytes: z.number().nullable(),
  thumbnailPath: z.string().nullable(),
  status: z.string(),
  encoder: z.string().nullable(),
});
