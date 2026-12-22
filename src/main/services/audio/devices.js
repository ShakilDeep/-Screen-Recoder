/**
 * Enumerates real audio playback and capture devices. Since device enumeration
 * is a Chromium renderer API with no main-process equivalent, this relays the
 * fixed enumerate script into the app window's renderer, then normalizes the
 * genuine result into validated output/input lists. Never fabricates entries.
 */
import { getMainWindow } from '../../windows/mainWindow.js';
import { splitAudioDevices } from './mapDevices.js';
import { ENUMERATE_AUDIO_DEVICES } from './enumerateScript.js';

export async function listAudioDevices() {
  const window = getMainWindow();
  if (!window) {
    return { outputs: [], inputs: [] };
  }
  try {
    const raw = await window.webContents.executeJavaScript(ENUMERATE_AUDIO_DEVICES, true);
    return splitAudioDevices(raw);
  } catch {
    return { outputs: [], inputs: [] };
  }
}
