/**
 * Floating recording control panel (REC-011): a small, frameless, always-on-top
 * window that shows the live timer and stop/pause controls while recording. It
 * loads the renderer in control-panel view and is excluded from capture so the
 * recorder's own controls never appear in the output. One instance at a time.
 */
import { app, BrowserWindow, screen } from 'electron';
import { fileURLToPath } from 'node:url';
import { hardenWebContents } from '../security/navigation.js';

const preloadPath = fileURLToPath(new URL('../preload/index.cjs', import.meta.url));
const rendererFile = fileURLToPath(new URL('../renderer/index.html', import.meta.url));

let panel = null;

export function openControlPanel() {
  if (panel && !panel.isDestroyed()) return panel;
  const { workArea } = screen.getPrimaryDisplay();
  panel = new BrowserWindow({
    width: 360,
    height: 92,
    x: Math.round(workArea.x + (workArea.width - 360) / 2),
    y: workArea.y + workArea.height - 132,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    backgroundColor: '#11131a',
    webPreferences: { preload: preloadPath, contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  panel.setContentProtection(true);
  hardenWebContents(panel.webContents);
  panel.once('ready-to-show', () => panel.show());
  loadPanel(panel);
  return panel;
}

export function closeControlPanel() {
  if (panel && !panel.isDestroyed()) panel.close();
  panel = null;
}

function loadPanel(window) {
  const devUrl = process.env.ELECTRON_RENDERER_URL;
  if (!app.isPackaged && devUrl) {
    window.loadURL(`${devUrl}?view=control`);
  } else {
    window.loadFile(rendererFile, { search: 'view=control' });
  }
}
