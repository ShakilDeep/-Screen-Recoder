/**
 * Screenshot orchestration. Validates the request, ensures the destination
 * folder exists, captures the real screen image, then either copies it to the
 * clipboard only or saves it (optionally also copying). Works whether or not a
 * recording is in progress, since capture is independent of the recorder.
 */
import { mkdir } from 'node:fs/promises';
import { captureImage } from './capture.js';
import { saveImage, copyImage } from './persist.js';

export async function takeScreenshot(options) {
  if (options.clipboardOnly) {
    await copyImage(await captureImage(options));
    return { ok: true, screenshot: null, copiedToClipboard: true, error: null };
  }
  if (!options.savePath) {
    return { ok: false, screenshot: null, copiedToClipboard: false, error: 'No save folder configured for screenshots.' };
  }
  await mkdir(options.savePath, { recursive: true });
  const image = await captureImage(options);
  const screenshot = await saveImage(image, options);
  return { ok: true, screenshot, copiedToClipboard: Boolean(options.toClipboard), error: null };
}
