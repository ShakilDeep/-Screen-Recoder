/**
 * Sequential export queue (spec §7 processing). Persists each job in
 * export_jobs, runs one FFmpeg job at a time, streams real parsed progress to
 * the renderer, verifies and records the output in the library on success, and
 * supports cancellation and error reporting. Source files are never deleted.
 */
import { existsSync } from 'node:fs';
import { writeAtomically } from '../files/atomicOutput.js';
import { runFfmpeg, killChild } from '../ffmpeg/ffmpegRunner.js';
import { parseProgressChunk, computePercent } from '../ffmpeg/progress.js';
import { prepareJob, validateSpec } from './processor.js';
import { basename } from 'node:path';
import { recordExportOutput } from './record.js';
import { broadcastExportEvent } from './events.js';
import { notify } from '../notifications.js';
import {
  insertJob, listJobs, getJob, updateJobStatus, updateJobProgress, clearFinishedJobs,
} from '../../database/repositories/exportJobsRepo.js';
import { JOB_STATUS, TERMINAL_STATUSES } from '../../../shared/constants/processing.js';

const pending = [];
const running = new Map();
let active = false;

const emit = () => broadcastExportEvent({ jobs: listJobs() });

export function enqueueExport(spec) {
  const row = insertJob({
    sourcePath: spec.sources[0], destinationPath: spec.destinationPath,
    format: spec.format, operation: spec.operation,
  });
  pending.push({ ...spec, id: row.id });
  emit();
  pump();
  return { ok: true, job: row };
}

async function pump() {
  if (active) return;
  const spec = pending.shift();
  if (!spec) return;
  active = true;
  await execute(spec);
  active = false;
  pump();
}

async function execute(spec) {
  try {
    await validateSpec(spec);
    updateJobStatus(spec.id, JOB_STATUS.RUNNING);
    emit();
    const encoder = await writeAtomically(spec.destinationPath, (partial) => transcodeJob(spec, partial));
    await recordExportOutput(spec, encoder);
    updateJobStatus(spec.id, JOB_STATUS.COMPLETED);
    notify('Export complete', basename(spec.destinationPath));
  } catch (err) {
    if (getJob(spec.id)?.status !== JOB_STATUS.CANCELED) {
      updateJobStatus(spec.id, JOB_STATUS.FAILED, err.message);
    }
  }
  emit();
}

async function transcodeJob(spec, partial) {
  const { args, totalMs, encoder, cleanup } = await prepareJob({ ...spec, destinationPath: partial });
  try {
    throwIfCanceled(spec.id);
    const { child, promise } = runFfmpeg(args, { onStdout: (t) => onProgress(spec.id, t, totalMs) });
    running.set(spec.id, child);
    await promise;
  } finally {
    running.delete(spec.id);
    await cleanup();
  }
  throwIfCanceled(spec.id);
  if (!existsSync(partial)) throw new Error('FFmpeg produced no output file.');
  updateJobProgress(spec.id, 100);
  return encoder;
}

function throwIfCanceled(id) {
  if (getJob(id)?.status === JOB_STATUS.CANCELED) throw new Error('Export canceled.');
}

function onProgress(id, text, totalMs) {
  const { timeMs, done } = parseProgressChunk(text);
  if (timeMs == null) return;
  updateJobProgress(id, done ? 100 : computePercent(timeMs, totalMs));
  emit();
}

export function cancelExport(id) {
  if (TERMINAL_STATUSES.includes(getJob(id)?.status)) return { ok: false };
  const index = pending.findIndex((spec) => spec.id === id);
  if (index >= 0) pending.splice(index, 1);
  const child = running.get(id);
  if (child) killChild(child);
  updateJobStatus(id, JOB_STATUS.CANCELED);
  emit();
  return { ok: true };
}

export function listExportJobs() {
  return { jobs: listJobs() };
}

export function clearExports() {
  clearFinishedJobs();
  emit();
  return { ok: true };
}
