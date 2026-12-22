/**
 * Zod request/response contract for the camera device-discovery IPC channel.
 * Merged into the main contract map so the enumerated camera list is validated
 * before it crosses back to the renderer, guaranteeing no malformed or
 * fabricated entries ever reach the camera selector UI.
 */
import { z } from 'zod';
import { CHANNELS } from '../constants/ipcChannels.js';
import { cameraDeviceListSchema } from './cameraShapes.js';

export const CAMERA_CONTRACTS = {
  [CHANNELS.CAMERA_LIST_DEVICES]: {
    request: z.object({}),
    response: cameraDeviceListSchema,
  },
};
