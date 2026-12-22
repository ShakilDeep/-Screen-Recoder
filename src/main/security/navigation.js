/**
 * Web contents navigation guard. Blocks in-app navigation to any origin other
 * than the renderer (dev server or local file), denies all programmatic window
 * creation, and diverts genuine external links to the user's system browser.
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { app, shell } from 'electron';
import { isRendererFile } from './rendererUrl.js';

export function hardenWebContents(contents) {
  contents.on('will-navigate', (event, url) => {
    if (!isAllowedNavigation(url)) {
      event.preventDefault();
    }
  });

  contents.setWindowOpenHandler(({ url }) => {
    if (isExternalHttp(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}

function isAllowedNavigation(url) {
  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  if (devServerUrl && url.startsWith(devServerUrl)) {
    return true;
  }
  return isRendererFile(url, pathToFileURL(join(app.getAppPath(), 'out', 'renderer', '/')).href);
}

function isExternalHttp(url) {
  return url.startsWith('https://') || url.startsWith('http://');
}
