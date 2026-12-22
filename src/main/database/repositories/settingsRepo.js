/**
 * Data-access module for the app_settings table. Uses parameterised prepared
 * statements for every query and a single transaction for bulk writes, upserting
 * key/value pairs with an updated_at timestamp. Backs settings persistence (1.6).
 */
import { getDatabase } from '../connection.js';

const UPSERT_SQL = `
  INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
`;

export function getSetting(key) {
  const row = getDatabase().prepare('SELECT value FROM app_settings WHERE key = ?').get(key);
  return row ? row.value : undefined;
}

export function getAllSettings() {
  const rows = getDatabase().prepare('SELECT key, value FROM app_settings').all();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export function setSetting(key, value) {
  getDatabase().prepare(UPSERT_SQL).run(key, String(value), Date.now());
}

export function clearSettings() {
  getDatabase().prepare('DELETE FROM app_settings').run();
}

export function setSettings(entries) {
  const db = getDatabase();
  const statement = db.prepare(UPSERT_SQL);
  const timestamp = Date.now();
  const writeMany = db.transaction((pairs) => {
    for (const [key, value] of Object.entries(pairs)) {
      statement.run(key, String(value), timestamp);
    }
  });
  writeMany(entries);
}
