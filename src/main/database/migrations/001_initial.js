/**
 * Initial schema (version 1): recordings, screenshots, app_settings, and
 * export_jobs tables per the data model, plus lookup indexes. Uses IF NOT
 * EXISTS so the migration is safe even if partially applied before.
 */
export default {
  version: 1,
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS recordings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_path TEXT NOT NULL,
        file_name TEXT NOT NULL,
        media_type TEXT NOT NULL,
        recording_mode TEXT,
        created_at INTEGER NOT NULL,
        duration_ms INTEGER,
        width INTEGER,
        height INTEGER,
        frame_rate REAL,
        video_codec TEXT,
        audio_codec TEXT,
        file_size_bytes INTEGER,
        thumbnail_path TEXT,
        status TEXT NOT NULL DEFAULT 'completed',
        notes TEXT
      );

      CREATE TABLE IF NOT EXISTS screenshots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_path TEXT NOT NULL,
        file_name TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        width INTEGER,
        height INTEGER,
        file_size_bytes INTEGER
      );

      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT,
        updated_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS export_jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        source_path TEXT NOT NULL,
        destination_path TEXT NOT NULL,
        format TEXT,
        status TEXT NOT NULL DEFAULT 'queued',
        progress REAL NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        completed_at INTEGER,
        error_message TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_recordings_created_at ON recordings (created_at);
      CREATE INDEX IF NOT EXISTS idx_recordings_media_type ON recordings (media_type);
      CREATE INDEX IF NOT EXISTS idx_screenshots_created_at ON screenshots (created_at);
      CREATE INDEX IF NOT EXISTS idx_export_jobs_status ON export_jobs (status);
    `);
  },
};
