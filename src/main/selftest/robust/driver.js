/**
 * Test driver for the robustness self-tests: opens the real main window and
 * operates the actual UI by clicking its buttons, so recordings run through
 * the same code path a user triggers. Env-gated harness only.
 */
import { BrowserWindow } from 'electron';
import { createMainWindow } from '../../windows/mainWindow.js';
import { getStatus } from '../../services/recording/manager.js';
import { listRecordings } from '../../database/repositories/recordingsRepo.js';
import { probeFile } from '../../services/ffmpeg/ffprobe.js';
import { runFfmpeg } from '../../services/ffmpeg/ffmpegRunner.js';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function until(check, what, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() > deadline) throw new Error(`timed out waiting for ${what}`);
    await sleep(200);
  }
}

export function assert(condition, message) {
  if (!condition) throw new Error(message);
}

export async function openApp() {
  const keeper = new BrowserWindow({ show: false });
  const window = createMainWindow();
  window.webContents.on('console-message', (e) => e.level === 'error' && console.log(`SELFTEST-CONSOLE ${e.message}`));
  await new Promise((r) => window.webContents.once('did-finish-load', r));
  const js = (code) => window.webContents.executeJavaScript(code, true);
  const click = (selector, text) => until(() => js(`(() => {
    const el = [...document.querySelectorAll(${JSON.stringify(selector)})]
      .find((e) => !e.disabled && e.textContent.includes(${JSON.stringify(text)}));
    el?.click(); return Boolean(el); })()`), `button "${text}"`, 20000)
    .catch(async (err) => {
      throw new Error(`${err.message}; page shows: ${(await js('document.body.innerText')).replace(/\s+/g, ' ').slice(0, 300)}`);
    });
  const errorText = () => js("document.querySelector('.recorder__error')?.textContent ?? ''");
  return { window, keeper, js, click, errorText };
}

export async function openRecorder(app) {
  await app.click('.card', 'Screen Only');
  await until(() => app.js("document.querySelectorAll('.srccard').length > 0"), 'capture sources');
}

export async function startRecording(app) {
  await app.click('button', 'Start Recording');
  await until(() => getStatus().state === 'recording', 'recording state', 20000);
}

export const newestId = () => Math.max(0, ...listRecordings().map((r) => r.id));

export async function savedAfter(baseline) {
  return until(() => listRecordings().find((r) => r.id > baseline), 'a saved recording', 90000);
}

export async function verifyFile(path) {
  const meta = await probeFile(path);
  assert(meta.hasVideo && meta.durationMs > 500, `invalid file ${path}`);
  const { stderr } = await runFfmpeg(['-v', 'error', '-i', path, '-f', 'null', '-']).promise;
  assert(!stderr.trim(), `decode errors: ${stderr.slice(0, 300)}`);
  return meta;
}
