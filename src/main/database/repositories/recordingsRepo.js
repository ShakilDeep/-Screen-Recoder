/**
 * Data-access module for the recordings table. Uses parameterised prepared
 * statements for inserts and queries and maps snake_case rows to the camelCase
 * record shape the IPC contract expects. A row is only ever written after a
 * recording has been finalized and verified.
 */
import { getDatabase } from '../connection.js';

const INSERT_SQL = `
  INSERT INTO recordings (
    file_path, file_name, media_type, recording_mode, created_at, duration_ms,
    width, height, frame_rate, video_codec, audio_codec, file_size_bytes,
    thumbnail_path, status, notes, encoder
  ) VALUES (
    @filePath, @fileName, @mediaType, @recordingMode, @createdAt, @durationMs,
    @width, @height, @frameRate, @videoCodec, @audioCodec, @fileSizeBytes,
    @thumbnailPath, @status, @notes, @encoder
  )
`;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    filePath: row.file_path,
    fileName: row.file_name,
    mediaType: row.media_type,
    recordingMode: row.recording_mode,
    createdAt: row.created_at,
    durationMs: row.duration_ms,
    width: row.width,
    height: row.height,
    frameRate: row.frame_rate,
    videoCodec: row.video_codec,
    audioCodec: row.audio_codec,
    fileSizeBytes: row.file_size_bytes,
    thumbnailPath: row.thumbnail_path,
    status: row.status,
    encoder: row.encoder ?? null,
  };
}

export function insertRecording(input) {
  const db = getDatabase();
  const result = db.prepare(INSERT_SQL).run({
    recordingMode: null, durationMs: null, width: null, height: null, frameRate: null,
    videoCodec: null, audioCodec: null, fileSizeBytes: null, thumbnailPath: null,
    status: 'completed', notes: null, encoder: null, ...input,
  });
  return getRecording(result.lastInsertRowid);
}

export function getRecording(id) {
  return toRecord(getDatabase().prepare('SELECT * FROM recordings WHERE id = ?').get(id));
}

export function listRecordings(mediaType) {
  const db = getDatabase();
  const rows = mediaType
    ? db.prepare('SELECT * FROM recordings WHERE media_type = ? ORDER BY created_at DESC').all(mediaType)
    : db.prepare('SELECT * FROM recordings ORDER BY created_at DESC').all();
  return rows.map(toRecord);
}

export function updateRecordingPath(id, filePath, fileName) {
  getDatabase()
    .prepare('UPDATE recordings SET file_path = ?, file_name = ? WHERE id = ?')
    .run(filePath, fileName, id);
  return getRecording(id);
}

export function deleteRecording(id) {
  return getDatabase().prepare('DELETE FROM recordings WHERE id = ?').run(id).changes > 0;
}
