/**
 * Data-access module for the screenshots table. Parameterised prepared
 * statements for insert, list, get and delete; maps snake_case rows to the
 * camelCase shape the IPC contract expects. A row is only written after a real
 * image has been saved to disk.
 */
import { getDatabase } from '../connection.js';

const INSERT_SQL = `
  INSERT INTO screenshots (file_path, file_name, created_at, width, height, file_size_bytes)
  VALUES (@filePath, @fileName, @createdAt, @width, @height, @fileSizeBytes)
`;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    filePath: row.file_path,
    fileName: row.file_name,
    createdAt: row.created_at,
    width: row.width,
    height: row.height,
    fileSizeBytes: row.file_size_bytes,
  };
}

export function insertScreenshot(input) {
  const db = getDatabase();
  const result = db.prepare(INSERT_SQL).run({
    width: null, height: null, fileSizeBytes: null, ...input,
  });
  return getScreenshot(result.lastInsertRowid);
}

export function getScreenshot(id) {
  return toRecord(getDatabase().prepare('SELECT * FROM screenshots WHERE id = ?').get(id));
}

export function listScreenshots() {
  return getDatabase()
    .prepare('SELECT * FROM screenshots ORDER BY created_at DESC')
    .all()
    .map(toRecord);
}

export function updateScreenshotPath(id, filePath, fileName) {
  getDatabase()
    .prepare('UPDATE screenshots SET file_path = ?, file_name = ? WHERE id = ?')
    .run(filePath, fileName, id);
  return getScreenshot(id);
}

export function deleteScreenshot(id) {
  return getDatabase().prepare('DELETE FROM screenshots WHERE id = ?').run(id).changes > 0;
}
