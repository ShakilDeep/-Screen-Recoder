/**
 * Data-access module for the export_jobs table. Parameterised prepared
 * statements record each conversion/trim/extract/merge job and its live status
 * and progress, so the Tools queue survives restarts and the UI can show real
 * history. Rows map between snake_case storage and the camelCase IPC shape.
 */
import { getDatabase } from '../connection.js';
import { JOB_STATUS, TERMINAL_STATUSES } from '../../../shared/constants/processing.js';

const INSERT_SQL = `
  INSERT INTO export_jobs (source_path, destination_path, format, operation, status, progress, created_at)
  VALUES (@sourcePath, @destinationPath, @format, @operation, @status, 0, @createdAt)
`;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    sourcePath: row.source_path,
    destinationPath: row.destination_path,
    format: row.format ?? null,
    operation: row.operation ?? null,
    status: row.status,
    progress: row.progress ?? 0,
    createdAt: row.created_at,
    completedAt: row.completed_at ?? null,
    errorMessage: row.error_message ?? null,
  };
}

export function insertJob({ sourcePath, destinationPath, format, operation }) {
  const db = getDatabase();
  const result = db.prepare(INSERT_SQL).run({
    sourcePath, destinationPath, format: format ?? null, operation: operation ?? null,
    status: JOB_STATUS.QUEUED, createdAt: Date.now(),
  });
  return getJob(result.lastInsertRowid);
}

export function getJob(id) {
  return toRecord(getDatabase().prepare('SELECT * FROM export_jobs WHERE id = ?').get(id));
}

export function listJobs() {
  return getDatabase().prepare('SELECT * FROM export_jobs ORDER BY created_at DESC').all().map(toRecord);
}

export function updateJobStatus(id, status, errorMessage = null) {
  const completedAt = TERMINAL_STATUSES.includes(status) ? Date.now() : null;
  getDatabase()
    .prepare('UPDATE export_jobs SET status = ?, error_message = ?, completed_at = ? WHERE id = ?')
    .run(status, errorMessage, completedAt, id);
  return getJob(id);
}

export function updateJobProgress(id, progress) {
  getDatabase().prepare('UPDATE export_jobs SET progress = ? WHERE id = ?').run(progress, id);
}

export function clearFinishedJobs() {
  const placeholders = TERMINAL_STATUSES.map(() => '?').join(', ');
  return getDatabase()
    .prepare(`DELETE FROM export_jobs WHERE status IN (${placeholders})`)
    .run(...TERMINAL_STATUSES).changes;
}

export function failInterruptedJobs() {
  return getDatabase()
    .prepare('UPDATE export_jobs SET status = ?, error_message = ?, completed_at = ? WHERE status IN (?, ?)')
    .run(JOB_STATUS.FAILED, 'Interrupted: the app closed before this export finished.', Date.now(),
      JOB_STATUS.QUEUED, JOB_STATUS.RUNNING).changes;
}
