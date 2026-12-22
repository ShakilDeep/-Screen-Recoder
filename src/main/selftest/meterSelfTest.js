/**
 * Automated input-level-meter self-test (plan 3.5). Env-gated: loads the app
 * renderer with mode=meter, applies the media permission policy, and waits for
 * the renderer to measure the real meter RMS while muted vs. a live tone. Proves
 * the meter is driven by actual samples (live ≫ muted). Test harness only.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { hardenWebContents } from '../security/navigation.js';
import { applyMediaPermissions } from '../security/permissions.js';

export async function runMeterSelfTest() {
  const outPath = process.env.SHAKIL_SELFTEST_OUT || '';
  applyMediaPermissions();
  const base = app.getAppPath();
  const window = new BrowserWindow({
    width: 600,
    height: 400,
    show: false,
    webPreferences: {
      preload: join(base, 'out', 'preload', 'index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  hardenWebContents(window.webContents);

  const result = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ ok: false, error: 'meter self-test timed out' }), 40000);
    window.webContents.on('console-message', (event, level, message) => {
      const text = message ?? event?.message ?? '';
      if (String(text).startsWith('SELFTEST-METER-RESULT')) {
        clearTimeout(timer);
        try {
          resolve(JSON.parse(String(text).replace('SELFTEST-METER-RESULT', '').trim()));
        } catch (err) {
          resolve({ ok: false, error: err.message });
        }
      }
    });
    window.loadFile(join(base, 'out', 'renderer', 'index.html'), { search: 'view=selftest&mode=meter' });
  });

  if (outPath) writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.log(result.ok
    ? `SELFTEST PASS meter: live=${result.rmsLive} muted=${result.rmsMuted}`
    : `SELFTEST FAIL meter: ${result.error || 'live level not above muted'}`);
  app.exit(result.ok ? 0 : 1);
}
