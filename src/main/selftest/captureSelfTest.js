/**
 * Automated capture self-test (plan 2.10). Env-gated test harness only: when
 * SHAKIL_SELFTEST is set, the app opens a hidden window that drives one real
 * recording of the chosen mode through the production pipeline, then this waits
 * for the finalized, FFprobe-verified library row, writes a result file, and
 * exits. Never part of the normal (release) launch path.
 */
import { writeFileSync, existsSync } from 'node:fs';
import { app } from 'electron';
import { openSelfTestWindow } from './window.js';
import { listRecordings } from '../database/repositories/recordingsRepo.js';

export async function runCaptureSelfTest() {
  const outPath = process.env.SHAKIL_SELFTEST_OUT || '';
  const mode = process.env.SHAKIL_SELFTEST_MODE || 'fullscreen';
  const secs = Math.max(0, Number(process.env.SHAKIL_SELFTEST_SECONDS) || 0);
  const baselineId = listRecordings()[0]?.id ?? 0;

  openSelfTestWindow(mode, secs);
  const result = await waitForRecording(baselineId, Math.max(60000, secs * 1000 * 5), mode);

  if (outPath) writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.log(result.ok ? `SELFTEST PASS ${mode}: ${result.filePath}` : `SELFTEST FAIL ${mode}: ${result.error}`);
  app.exit(result.ok ? 0 : 1);
}

function waitForRecording(baselineId, timeoutMs, mode) {
  const started = Date.now();
  return new Promise((resolve) => {
    const timer = setInterval(() => {
      const latest = listRecordings()[0];
      if (latest && latest.id > baselineId) {
        clearInterval(timer);
        resolve({
          ok: Boolean(latest.filePath && existsSync(latest.filePath)),
          mode,
          filePath: latest.filePath,
          width: latest.width,
          height: latest.height,
          durationMs: latest.durationMs,
          videoCodec: latest.videoCodec,
          audioCodec: latest.audioCodec,
          error: null,
        });
      } else if (Date.now() - started > timeoutMs) {
        clearInterval(timer);
        resolve({ ok: false, mode, error: 'no verified recording within timeout' });
      }
    }, 500);
  });
}
