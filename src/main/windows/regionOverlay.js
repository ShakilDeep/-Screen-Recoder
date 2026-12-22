/**
 * Transparent full-display overlay window for custom-region selection. Covers
 * the chosen display so the user can drag a capture rectangle directly over the
 * real screen; the overlay renderer reports the picked region back over IPC. One
 * instance at a time; excluded from capture via content protection.
 */
import { app, BrowserWindow, screen } from 'electron';
import { fileURLToPath } from 'node:url';
import { hardenWebContents } from '../security/navigation.js';

const preloadPath = fileURLToPath(new URL('../preload/index.cjs', import.meta.url));
const rendererFile = fileURLToPath(new URL('../renderer/index.html', import.meta.url));

let overlay = null;

export function openRegionOverlay(displayId) {
  closeRegionOverlay();
  const display = findDisplay(displayId);
  const { x, y, width, height } = display.bounds;
  overlay = new BrowserWindow({
    x, y, width, height,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    fullscreenable: false,
    backgroundColor: '#00000000',
    webPreferences: { preload: preloadPath, contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  overlay.setContentProtection(true);
  overlay.setAlwaysOnTop(true, 'screen-saver');
  hardenWebContents(overlay.webContents);
  loadOverlay(overlay, display.scaleFactor);
  return overlay;
}

export function closeRegionOverlay() {
  if (overlay && !overlay.isDestroyed()) overlay.close();
  overlay = null;
}

function findDisplay(displayId) {
  const all = screen.getAllDisplays();
  return all.find((d) => String(d.id) === String(displayId)) ?? screen.getPrimaryDisplay();
}

function loadOverlay(window, scaleFactor) {
  const search = `view=region&scale=${scaleFactor}`;
  const devUrl = process.env.ELECTRON_RENDERER_URL;
  if (!app.isPackaged && devUrl) {
    window.loadURL(`${devUrl}?${search}`);
  } else {
    window.loadFile(rendererFile, { search });
  }
}
