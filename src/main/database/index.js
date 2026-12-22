/**
 * Database entry point. Opens the shared connection and brings the schema up to
 * date on startup, returning the live handle and the applied schema version.
 * Re-exports connection helpers for callers that only need the handle.
 */
import { getDatabase, closeDatabase } from './connection.js';
import { runMigrations } from './migrations/index.js';

export function initializeDatabase() {
  const db = getDatabase();
  const version = runMigrations(db);
  return { db, version };
}

export { getDatabase, closeDatabase };
