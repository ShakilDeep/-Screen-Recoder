/**
 * Enumerates real capturable sources: physical displays (correlated with the
 * Electron screen module for bounds, scale factor and primary flag) and open
 * windows, each with a snapshot thumbnail. Returns only genuine OS sources so
 * the selector UI never shows a fabricated entry.
 */
import { desktopCapturer, screen } from 'electron';
import { splitScreenAndWindow } from './sourceMap.js';

const THUMB = { width: 320, height: 180 };

export async function listSources() {
  const sources = await desktopCapturer.getSources({
    types: ['screen', 'window'],
    thumbnailSize: THUMB,
    fetchWindowIcons: false,
  });
  const displays = screen.getAllDisplays();
  const primaryId = String(screen.getPrimaryDisplay().id);
  return splitScreenAndWindow(sources, displays, primaryId);
}
