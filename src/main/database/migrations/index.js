/**
 * Migration runner. Tracks schema state via SQLite's user_version pragma and
 * applies only migrations newer than the current version, each inside a
 * transaction. Re-running is a no-op once every migration is applied, so it is
 * safe to call on every launch.
 */
import migration001 from './001_initial.js';
import migration002 from './002_processing.js';

const MIGRATIONS = [migration001, migration002];

export function runMigrations(db) {
  const current = db.pragma('user_version', { simple: true });
  const pending = MIGRATIONS.filter((migration) => migration.version > current).sort(
    (a, b) => a.version - b.version,
  );

  for (const migration of pending) {
    const apply = db.transaction(() => {
      migration.up(db);
      db.pragma(`user_version = ${migration.version}`);
    });
    apply();
  }

  return db.pragma('user_version', { simple: true });
}
