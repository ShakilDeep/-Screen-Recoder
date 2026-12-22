/**
 * Real-output acceptance self-test for Milestone 6 processing. Detects encoders,
 * synthesizes a source clip with FFmpeg, then drives the real export queue
 * through convert, trim, extract-audio and merge, FFprobe-verifying each output,
 * confirming the source is never deleted, and that a running job can be canceled.
 */
import { app } from 'electron';
import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { runFfmpeg } from '../services/ffmpeg/ffmpegRunner.js';
import { probeFile } from '../services/ffmpeg/ffprobe.js';
import { detectVideoEncoders } from '../services/ffmpeg/encoders.js';
import { enqueueExport, cancelExport } from '../services/export/queue.js';
import { checkFileSafety } from './safetyChecks.js';
import { getJob } from '../database/repositories/exportJobsRepo.js';
import { OPERATIONS, JOB_STATUS, TERMINAL_STATUSES } from '../../shared/constants/processing.js';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const pass = (m) => { console.log(`SELFTEST PASS process: ${m}`); app.exit(0); };
const fail = (m) => { console.log(`SELFTEST FAIL process: ${m}`); app.exit(1); };

async function makeSource(path, seconds) {
  await runFfmpeg(['-y', '-f', 'lavfi', '-i', `testsrc=duration=${seconds}:size=1280x720:rate=30`,
    '-f', 'lavfi', '-i', `sine=frequency=440:duration=${seconds}`, '-c:v', 'libx264', '-preset',
    'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', path]).promise;
}

function waitForJob(id) {
  return new Promise((resolve) => {
    const tick = () => {
      const job = getJob(id);
      if (job && TERMINAL_STATUSES.includes(job.status)) resolve(job);
      else setTimeout(tick, 200);
    };
    tick();
  });
}

async function runJob(spec) {
  const res = enqueueExport({ encoderPref: 'libx264', hardwareAccel: false, params: {}, ...spec });
  return waitForJob(res.job.id);
}

export async function runProcessSelfTest() {
  try {
    const dir = join(app.getPath('temp'), 'shakil-proc-selftest');
    await mkdir(dir, { recursive: true });
    console.log(`SELFTEST-ENCODERS ${(await detectVideoEncoders()).join(',')}`);
    const src = join(dir, 'src.mp4');
    await makeSource(src, 3);
    if (!existsSync(src)) return fail('could not synthesize source');

    const webm = join(dir, 'out.webm');
    let job = await runJob({ operation: OPERATIONS.CONVERT, sources: [src], destinationPath: webm, format: 'webm', params: { quality: 'low' } });
    if (job.status !== JOB_STATUS.COMPLETED) return fail(`convert ${job.status} ${job.errorMessage || ''}`);
    let meta = await probeFile(webm);
    if (!meta.hasVideo || meta.videoCodec !== 'vp9') return fail('converted webm invalid');
    console.log(`SELFTEST-CONVERT ${meta.width}x${meta.height} ${meta.videoCodec} progress=${job.progress}`);

    const trimmed = join(dir, 'trim.mp4');
    job = await runJob({ operation: OPERATIONS.TRIM, sources: [src], destinationPath: trimmed, format: 'mp4', params: { startSec: 1, endSec: 2, quality: 'medium' } });
    if (job.status !== JOB_STATUS.COMPLETED) return fail(`trim ${job.status}`);
    meta = await probeFile(trimmed);
    if (!(meta.durationMs > 600 && meta.durationMs < 1600)) return fail(`trim duration ${meta.durationMs}`);
    console.log(`SELFTEST-TRIM ${meta.durationMs}ms`);

    const m4a = join(dir, 'audio.m4a');
    job = await runJob({ operation: OPERATIONS.EXTRACT_AUDIO, sources: [src], destinationPath: m4a, params: { audioFormat: 'm4a' } });
    if (job.status !== JOB_STATUS.COMPLETED) return fail(`extract ${job.status}`);
    meta = await probeFile(m4a);
    if (meta.hasVideo || !meta.hasAudio) return fail('extracted audio has wrong streams');
    console.log(`SELFTEST-EXTRACT ${meta.audioCodec}`);

    const merged = join(dir, 'merged.mp4');
    job = await runJob({ operation: OPERATIONS.MERGE, sources: [src, src], destinationPath: merged, format: 'mp4', params: { quality: 'low' } });
    if (job.status !== JOB_STATUS.COMPLETED) return fail(`merge ${job.status}`);
    meta = await probeFile(merged);
    if (!(meta.durationMs > 5000)) return fail(`merge duration ${meta.durationMs}`);
    console.log(`SELFTEST-MERGE ${meta.durationMs}ms`);
    if (!existsSync(src)) return fail('source file was deleted by an operation');

    const longSrc = join(dir, 'long.mp4');
    await makeSource(longSrc, 20);
    const cancelOut = join(dir, 'cancel.mp4');
    const row = enqueueExport({ operation: OPERATIONS.CONVERT, sources: [longSrc], destinationPath: cancelOut, format: 'mp4', params: { quality: 'high' }, encoderPref: 'libx264', hardwareAccel: false });
    await delay(800);
    cancelExport(row.job.id);
    const canceled = await waitForJob(row.job.id);
    if (canceled.status !== JOB_STATUS.CANCELED) return fail(`cancel status ${canceled.status}`);
    await delay(1500);
    if (existsSync(cancelOut)) return fail('canceled job left a partial output file');
    console.log('SELFTEST-CANCEL ok partial output removed');

    await checkFileSafety({ dir, src, runJob });
    pass('convert+trim+extract+merge valid, cancel works, user files protected');
  } catch (err) {
    fail(err.message);
  }
}
