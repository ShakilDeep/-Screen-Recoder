/**
 * Automated screenshot self-test (plan 5.4). Env-gated: when SHAKIL_SELFTEST
 * runs with mode=screenshot, the app opens a hidden window that captures one
 * real screenshot through the production pipeline, then this waits for the new
 * screenshots row, writes a result file and exits. Never on the release path.
 */
import { writeFileSync, existsSync, statSync } from 'node:fs';
import { app } from 'electron';
import { openSelfTestWindow } from './window.js';
import { listScreenshots } from '../database/repositories/screenshotsRepo.js';

export async function runScreenshotSelfTest() {
  const outPath = process.env.SHAKIL_SELFTEST_OUT || '';
  const baselineId = listScreenshots()[0]?.id ?? 0;
  openSelfTestWindow('screenshot');
  const result = await waitForShot(baselineId, 60000);
  if (outPath) writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.log(result.ok ? `SELFTEST PASS screenshot: ${result.filePath}` : `SELFTEST FAIL screenshot: ${result.error}`);
  app.exit(result.ok ? 0 : 1);
}

function waitForShot(baselineId, timeoutMs) {
  const started = Date.now();
  return new Promise((resolve) => {
    const timer = setInterval(() => {
      const latest = listScreenshots()[0];
      if (latest && latest.id > baselineId) {
        clearInterval(timer);
        const exists = Boolean(latest.filePath && existsSync(latest.filePath));
        resolve({
          ok: exists && statSync(latest.filePath).size > 0,
          filePath: latest.filePath,
          width: latest.width,
          height: latest.height,
          fileSizeBytes: latest.fileSizeBytes,
          error: exists ? null : 'screenshot file missing',
        });
      } else if (Date.now() - started > timeoutMs) {
        clearInterval(timer);
        resolve({ ok: false, error: 'no screenshot row within timeout' });
      }
    }, 500);
  });
}
