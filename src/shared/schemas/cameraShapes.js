/**
 * Zod shapes for camera device discovery. A camera device mirrors the real
 * Chromium MediaDeviceInfo videoinput entry (deviceId, label, groupId). The
 * list wraps the enumerated cameras. Shared by the main contract and renderer
 * validation so no fabricated camera ever reaches the selector UI.
 */
import { z } from 'zod';

export const cameraDeviceSchema = z.object({
  deviceId: z.string(),
  label: z.string(),
  groupId: z.string(),
});

export const cameraDeviceListSchema = z.object({
  cameras: z.array(cameraDeviceSchema),
});
