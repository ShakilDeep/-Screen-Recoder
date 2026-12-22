/**
 * Persists a captured NativeImage: encodes it to PNG or JPEG, writes it to the
 * chosen folder with a safe timestamped name, optionally copies it to the
 * clipboard, and records a screenshots row. Returns the saved record so the
 * library can show it immediately. Writes real bytes only.
 */
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { clipboard, ClipboardItem } from 'electron';
import { buildBaseName, finalFileName } from '../recording/naming.js';
import { insertScreenshot } from '../../database/repositories/screenshotsRepo.js';

export function copyImage(image) {
  const png = new Blob([image.toPNG()], { type: 'image/png' });
  return clipboard.write([new ClipboardItem({ 'image/png': png })]);
}

export async function saveImage(image, { format, savePath, toClipboard }) {
  const ext = format === 'jpg' ? 'jpg' : 'png';
  const buffer = ext === 'jpg' ? image.toJPEG(92) : image.toPNG();
  const { width, height } = image.getSize();
  const fileName = finalFileName(buildBaseName('screenshot'), ext);
  const filePath = join(savePath, fileName);
  await writeFile(filePath, buffer);
  if (toClipboard) await copyImage(image);
  return insertScreenshot({ filePath, fileName, createdAt: Date.now(), width, height, fileSizeBytes: buffer.length });
}
