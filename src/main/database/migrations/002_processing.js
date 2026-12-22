/**
 * Schema version 2 (Milestone 6): records the active video encoder on each
 * recording so the library can display it, and the operation on each export job.
 * Columns are added defensively (ignoring the duplicate-column error) so the
 * migration stays idempotent even if a prior partial run already added them.
 */
function addColumn(db, table, column, type) {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  } catch (err) {
    if (!/duplicate column name/i.test(err.message)) throw err;
  }
}

export default {
  version: 2,
  up(db) {
    addColumn(db, 'recordings', 'encoder', 'TEXT');
    addColumn(db, 'export_jobs', 'operation', 'TEXT');
  },
};
