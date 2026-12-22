/**
 * Robustness scenarios for the remaining screens, driven by real clicks: the
 * floating control panel, the drag-to-select region overlay, the audio-only
 * page and the screenshot page.
 */
import { BrowserWindow } from 'electron';
import { listScreenshots } from '../../database/repositories/screenshotsRepo.js';
import { probeFile } from '../../services/ffmpeg/ffprobe.js';
import {
  assert, sleep, until, openRecorder, startRecording, newestId, savedAfter, verifyFile,
} from './driver.js';

const windowFor = (view) => until(
  () => BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().includes(`view=${view}`)),
  `${view} window`, 15000);

const press = (window, index) => until(() => window.webContents.executeJavaScript(
  `(() => { const b = document.querySelectorAll('.panel__btn')[${index}]; b?.click(); return Boolean(b); })()`),
  'panel button', 15000);

export async function controlPanel(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  const panel = await windowFor('control');
  await sleep(2000);
  await press(panel, 0);
  await sleep(2000);
  await press(panel, 0);
  await sleep(1500);
  await press(panel, 1);
  const meta = await verifyFile((await savedAfter(base)).filePath);
  assert(meta.durationMs < 5000, `panel pause ignored: ${meta.durationMs}ms`);
  return `panel pause, resume and stop saved ${meta.durationMs}ms`;
}

export async function regionOverlay(app) {
  await openRecorder(app);
  await app.click('button', 'Select Region');
  const overlay = await windowFor('region');
  await sleep(1500);
  await overlay.webContents.executeJavaScript(`(async () => {
    const root = document.querySelector('.region');
    const fire = (type, x, y) => root.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }));
    const wait = () => new Promise((r) => setTimeout(r, 100));
    fire('mousedown', 100, 100); await wait(); fire('mousemove', 500, 400); await wait();
    fire('mouseup', 500, 400); await wait();
    [...document.querySelectorAll('button')].find((b) => b.textContent === 'Confirm').click();
  })()`);
  await until(() => app.js("Boolean(document.querySelector('.recorder__chip'))"), 'selected region', 10000);
  const base = newestId();
  await startRecording(app);
  await sleep(2500);
  await app.click('button', 'Stop');
  const meta = await verifyFile((await savedAfter(base)).filePath);
  assert(meta.width === 400 && meta.height === 300, `wrong region size ${meta.width}x${meta.height}`);
  return `dragged region recorded at ${meta.width}x${meta.height}`;
}

export async function audioOnly(app) {
  await app.click('.card', 'Audio Only');
  await sleep(1500);
  const base = newestId();
  await startRecording(app);
  await sleep(3000);
  await app.click('button', 'Stop');
  const meta = await probeFile((await savedAfter(base)).filePath);
  assert(meta.hasAudio && !meta.hasVideo && meta.durationMs > 2000, 'not a valid audio-only file');
  return `audio-only page saved ${meta.durationMs}ms ${meta.audioCodec}`;
}

export async function screenshotPage(app) {
  await app.click('.card', 'Screenshot');
  const before = listScreenshots().length;
  await app.click('button', 'Capture');
  await until(() => listScreenshots().length === before + 1, 'a saved screenshot', 20000);
  return 'screenshot page saved an image';
}
