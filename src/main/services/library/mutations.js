/**
 * Library mutations: rename and delete for both recordings and screenshots.
 * Rename moves the real file and updates the row; delete removes the row and,
 * only when the caller passes an explicit deleteFile flag (a confirmed user
 * action), unlinks the file and its thumbnail. Never deletes data silently.
 */
import { existsSync } from 'node:fs';
import { rename as renameFile, unlink } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { samePath } from '../files/paths.js';
import { sanitizeFileName } from '../recording/naming.js';
import { getRecording, updateRecordingPath, deleteRecording } from '../../database/repositories/recordingsRepo.js';
import { getScreenshot, updateScreenshotPath, deleteScreenshot } from '../../database/repositories/screenshotsRepo.js';

function repoFor(kind) {
  if (kind === 'screenshot') return { get: getScreenshot, setPath: updateScreenshotPath, remove: deleteScreenshot };
  return { get: getRecording, setPath: updateRecordingPath, remove: deleteRecording };
}

export async function renameItem(kind, id, newName) {
  const repo = repoFor(kind);
  const rec = repo.get(id);
  if (!rec) throw new Error('Item not found.');
  const ext = extname(rec.filePath);
  const base = sanitizeFileName(newName).replace(/\.+$/, '') || 'Untitled';
  const fileName = base.toLowerCase().endsWith(ext.toLowerCase()) ? base : `${base}${ext}`;
  const filePath = join(dirname(rec.filePath), fileName);
  if (!samePath(filePath, rec.filePath) && existsSync(filePath)) {
    throw new Error(`A file named ${fileName} already exists.`);
  }
  if (existsSync(rec.filePath) && filePath !== rec.filePath) await renameFile(rec.filePath, filePath);
  repo.setPath(id, filePath, fileName);
  return { ok: true };
}

export async function deleteItem(kind, id, deleteFile) {
  const repo = repoFor(kind);
  const rec = repo.get(id);
  if (!rec) return { ok: true };
  if (deleteFile) {
    if (existsSync(rec.filePath)) await unlink(rec.filePath);
    if (rec.thumbnailPath && existsSync(rec.thumbnailPath)) await unlink(rec.thumbnailPath);
  }
  repo.remove(id);
  return { ok: true };
}
