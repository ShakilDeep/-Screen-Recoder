/**
 * Zod shapes for audio device discovery. An audio device mirrors the real
 * Chromium MediaDeviceInfo (deviceId, label, kind, groupId) plus a derived
 * default flag; the list separates playback (output) and capture (input)
 * devices. Shared by the main contract and renderer validation.
 */
import { z } from 'zod';

export const AUDIO_KINDS = Object.freeze({ OUTPUT: 'audiooutput', INPUT: 'audioinput' });

export const audioDeviceSchema = z.object({
  deviceId: z.string(),
  label: z.string(),
  kind: z.enum([AUDIO_KINDS.OUTPUT, AUDIO_KINDS.INPUT]),
  groupId: z.string(),
  isDefault: z.boolean(),
});

export const audioDeviceListSchema = z.object({
  outputs: z.array(audioDeviceSchema),
  inputs: z.array(audioDeviceSchema),
});
