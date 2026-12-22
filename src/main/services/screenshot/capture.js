/**
 * Grabs a real screen image as an Electron NativeImage via desktopCapturer.
 * Full-screen / selected-monitor capture requests the display at its physical
 * pixel size; window capture grabs a native-size frame; region crops the captured
 * display image. Returns genuine pixels — never a synthesized placeholder.
 */
import { desktopCapturer, screen } from 'electron';
import { grabWindow } from './windowGrab.js';

async function displayImage(displayId) {
  const displays = screen.getAllDisplays();
  const display = (displayId && displays.find((d) => String(d.id) === String(displayId))) || screen.getPrimaryDisplay();
  const size = {
    width: Math.round(display.bounds.width * display.scaleFactor),
    height: Math.round(display.bounds.height * display.scaleFactor),
  };
  const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: size });
  const src = sources.find((s) => s.display_id === String(display.id)) ?? sources[0];
  return src?.thumbnail ?? null;
}

export async function captureImage({ mode, sourceId, displayId, region }) {
  const image = mode === 'window' ? await grabWindow(sourceId) : await displayImage(displayId);
  if (!image || image.isEmpty()) {
    throw new Error('Could not capture the screen. No image was produced.');
  }
  if (mode === 'region' && region) {
    return image.crop({ x: region.x, y: region.y, width: region.width, height: region.height });
  }
  return image;
}
