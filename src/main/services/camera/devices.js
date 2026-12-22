/**
 * Enumerates real camera (videoinput) devices. Since device enumeration is a
 * Chromium renderer API with no main-process equivalent, this relays the fixed
 * enumerate script into the app window's renderer, then normalizes the genuine
 * result into a validated camera list. Never fabricates entries.
 */
import { getMainWindow } from '../../windows/mainWindow.js';
import { mapCameraDevices } from './mapDevices.js';
import { ENUMERATE_CAMERA_DEVICES } from './enumerateScript.js';

export async function listCameraDevices() {
  const window = getMainWindow();
  if (!window) return { cameras: [] };
  try {
    const raw = await window.webContents.executeJavaScript(ENUMERATE_CAMERA_DEVICES, true);
    return { cameras: mapCameraDevices(raw) };
  } catch {
    return { cameras: [] };
  }
}
