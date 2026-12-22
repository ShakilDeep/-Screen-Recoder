/**
 * Factory for the hardened main BrowserWindow. Applies the security baseline
 * (context isolation on, node integration off, narrow preload), loads the Vite
 * dev server in development or the built HTML in production, and reveals the
 * window only once its first paint is ready.
 */
import { app, BrowserWindow } from 'electron';
import { fileURLToPath } from 'node:url';
import { hardenWebContents } from '../security/navigation.js';
import { readSetting } from '../services/settingsService.js';
import { ensureTray } from '../services/tray.js';
import { guardRecordingWindow } from '../services/recording/guards.js';

const preloadPath = fileURLToPath(new URL('../preload/index.cjs', import.meta.url));
const rendererFile = fileURLToPath(new URL('../renderer/index.html', import.meta.url));

let mainWindowRef = null;

export function getMainWindow() {
  return mainWindowRef && !mainWindowRef.isDestroyed() ? mainWindowRef : null;
}

export function createMainWindow() {
  const window = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: '#0f1115',
    autoHideMenuBar: true,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
      backgroundThrottling: false,
    },
  });

  hardenWebContents(window.webContents);
  guardRecordingWindow(window);
  window.once('ready-to-show', () => window.show());
  window.on('minimize', (event) => {
    if (readSetting('minimizeToTray') === 'true' && ensureTray(window)) {
      event.preventDefault();
      window.hide();
    }
  });
  window.on('closed', () => {
    if (mainWindowRef === window) mainWindowRef = null;
  });
  loadRenderer(window);
  mainWindowRef = window;
  return window;
}

function loadRenderer(window) {
  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  if (!app.isPackaged && devServerUrl) {
    window.loadURL(devServerUrl);
  } else {
    window.loadFile(rendererFile);
  }
}
