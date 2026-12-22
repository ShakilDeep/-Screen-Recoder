/**
 * Robustness scenarios for a live recording: pause/resume with a screenshot,
 * low disk space, system sleep, a vanishing capture source and closing the
 * window. Each must end with a saved, fully decodable file.
 */
import { BrowserWindow, powerMonitor } from 'electron';
import { getStatus } from '../../services/recording/manager.js';
import { listScreenshots } from '../../database/repositories/screenshotsRepo.js';
import {
  assert, sleep, until, openRecorder, startRecording, newestId, savedAfter, verifyFile,
} from './driver.js';

export async function pauseResume(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(2000);
  await app.click('button', 'Pause');
  await until(() => getStatus().state === 'paused', 'paused');
  const shots = listScreenshots().length;
  const shot = await app.js("(async () => window.shakil.screenshot.capture({ mode: 'fullscreen', savePath: (await window.shakil.settings.getAll()).savePath }))()");
  assert(listScreenshots().length === shots + 1, `screenshot during recording failed: ${shot.error}`);
  await sleep(4000);
  await app.click('button', 'Resume');
  await sleep(2000);
  await app.click('button', 'Stop');
  const meta = await verifyFile((await savedAfter(base)).filePath);
  assert(meta.durationMs > 3000 && meta.durationMs < 6000, `paused span not excluded: ${meta.durationMs}ms`);
  return `duration ${meta.durationMs}ms excludes 4s pause; screenshot taken mid-recording`;
}

export async function lowDisk(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(2500);
  process.env.SHAKIL_MIN_FREE_BYTES = String(Number.MAX_SAFE_INTEGER);
  const meta = await verifyFile((await savedAfter(base)).filePath);
  delete process.env.SHAKIL_MIN_FREE_BYTES;
  await until(async () => (await app.errorText()).includes('disk is almost full'), 'disk message');
  return `auto-stopped and saved ${meta.durationMs}ms with a disk-full message`;
}

export async function systemSleep(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(2000);
  powerMonitor.emit('suspend');
  await until(() => getStatus().state === 'paused', 'pause on suspend');
  await sleep(2000);
  await app.click('button', 'Resume');
  await sleep(1500);
  await app.click('button', 'Stop');
  const meta = await verifyFile((await savedAfter(base)).filePath);
  return `simulated suspend paused it; saved ${meta.durationMs}ms after resume`;
}

export async function sourceGone(app) {
  const target = new BrowserWindow({ width: 640, height: 480, title: 'ShakilTarget' });
  await target.loadURL('data:text/html,<title>ShakilTarget</title><h1>target</h1>');
  await sleep(1000);
  await openRecorder(app);
  await app.click('.srccard', 'ShakilTarget');
  const base = newestId();
  await startRecording(app);
  await sleep(3000);
  target.destroy();
  const meta = await verifyFile((await savedAfter(base)).filePath);
  await until(async () => (await app.errorText()).includes('no longer available'), 'source message');
  return `captured window destroyed; saved ${meta.durationMs}ms with a message`;
}

export async function closeWindow(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(2500);
  app.window.close();
  const meta = await verifyFile((await savedAfter(base)).filePath);
  await until(() => app.window.isDestroyed(), 'window to close');
  return `closing mid-recording saved ${meta.durationMs}ms, then closed`;
}
