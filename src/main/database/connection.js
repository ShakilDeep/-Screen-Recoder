/**
 * SQLite connection manager. Opens a single better-sqlite3 handle to the
 * database stored under Electron's userData directory, enables WAL journaling
 * and foreign keys, and exposes the shared instance plus a clean shutdown.
 */
import { join } from 'node:path';
import { app } from 'electron';
import Database from 'better-sqlite3';

const DB_FILE = 'shakil-screen-recoder.db';

let instance = null;

export function getDatabase() {
  if (instance) {
    return instance;
  }
  instance = new Database(join(app.getPath('userData'), DB_FILE));
  instance.pragma('journal_mode = WAL');
  instance.pragma('foreign_keys = ON');
  return instance;
}

export function closeDatabase() {
  if (instance) {
    instance.close();
    instance = null;
  }
}
