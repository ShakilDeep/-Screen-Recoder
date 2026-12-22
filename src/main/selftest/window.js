/**
 * Shared helper for the automated self-tests: opens a hidden window that loads
 * the built renderer in self-test mode and relays the renderer's SELFTEST
 * console lines to the main stdout. Used by the capture, audio and screenshot
 * self-tests so each harness stays small and consistent.
 */
import { join } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { hardenWebContents } from '../security/navigation.js';

export function openSelfTestWindow(mode, secs = 0) {
  const base = app.getAppPath();
  const window = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,
    webPreferences: {
      preload: join(base, 'out', 'preload', 'index.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  hardenWebContents(window.webContents);
  window.webContents.on('console-message', (event, level, message) => {
    const text = message ?? event?.message ?? '';
    if (String(text).startsWith('SELFTEST')) console.log(`[renderer] ${text}`);
  });
  window.loadFile(join(base, 'out', 'renderer', 'index.html'), {
    search: `view=selftest&mode=${encodeURIComponent(mode)}${secs ? `&secs=${secs}` : ''}`,
  });
  return window;
}
