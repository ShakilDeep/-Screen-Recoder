/**
 * Global recording hotkeys (REC-013). Registers OS-level accelerators via
 * Electron's globalShortcut so start/stop and pause/resume work even when the
 * app is not focused, invoking injected callbacks. All shortcuts are
 * unregistered on stop and on app quit to avoid leaking system bindings.
 */
import { globalShortcut } from 'electron';
import { readSetting } from './settingsService.js';

let active = [];

export function registerRecordingHotkeys({ onToggleStop, onTogglePause }) {
  unregisterRecordingHotkeys();
  const stop = readSetting('hotkeyStop') || 'Control+Shift+F9';
  const pause = readSetting('hotkeyPause') || 'Control+Shift+F10';
  const results = {
    toggleStop: safeRegister(stop, onToggleStop),
    togglePause: safeRegister(pause, onTogglePause),
  };
  active = [stop, pause];
  return { bindings: { toggleStop: stop, togglePause: pause }, results };
}

export function unregisterRecordingHotkeys() {
  for (const accelerator of active) {
    if (globalShortcut.isRegistered(accelerator)) {
      globalShortcut.unregister(accelerator);
    }
  }
  active = [];
}

function safeRegister(accelerator, callback) {
  if (typeof callback !== 'function') return false;
  try {
    return globalShortcut.register(accelerator, callback);
  } catch {
    return false;
  }
}
