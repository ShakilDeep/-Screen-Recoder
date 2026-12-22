/**
 * Zod request/response contract for the audio device-discovery IPC channel.
 * Merged into the main contract map so the enumerated device list is validated
 * before it crosses back to the renderer, guaranteeing no malformed or
 * fabricated entries ever reach the selector UI.
 */
import { z } from 'zod';
import { CHANNELS } from '../constants/ipcChannels.js';
import { audioDeviceListSchema } from './audioShapes.js';

export const AUDIO_CONTRACTS = {
  [CHANNELS.AUDIO_LIST_DEVICES]: {
    request: z.object({}),
    response: audioDeviceListSchema,
  },
  [CHANNELS.AUDIO_RENDER_ENDPOINTS]: {
    request: z.object({}),
    response: z.object({
      available: z.boolean(),
      endpoints: z.array(z.object({ id: z.string(), name: z.string() })),
    }),
  },
};
