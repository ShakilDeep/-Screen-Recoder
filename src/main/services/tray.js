/**
 * System-tray integration (APP-006) backing the minimize-to-tray setting. Lazily
 * creates a single Tray with a Show/Quit menu and returns it, or null if the
 * platform refuses one — callers then skip hiding the window so it can never
 * become unreachable. Uses a small embedded icon so no asset file is required.
 */
import { Tray, Menu, nativeImage, app } from 'electron';

const ICON_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAHElEQVR42mNk' +
  'YPhfz0BBwDgYwKhhVAwVGQwAAG9hA/0D8f0cAAAAAElFTkSuQmCC';

let tray = null;

function showWindow(window) {
  if (window && !window.isDestroyed()) {
    window.show();
    window.focus();
  }
}

export function ensureTray(window) {
  if (tray && !tray.isDestroyed()) return tray;
  try {
    tray = new Tray(nativeImage.createFromDataURL(ICON_DATA_URL));
    tray.setToolTip('Shakil Screen Recoder');
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Show Shakil Screen Recoder', click: () => showWindow(window) },
        { type: 'separator' },
        { label: 'Quit', click: () => app.quit() },
      ]),
    );
    tray.on('click', () => showWindow(window));
    return tray;
  } catch {
    tray = null;
    return null;
  }
}

export function destroyTray() {
  if (tray && !tray.isDestroyed()) tray.destroy();
  tray = null;
}
