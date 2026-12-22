/**
 * Acceptance scenarios for recording features that were built but untested:
 * countdown with timer, automatic stop, camera mute, and in-app playback with
 * file details. Driven through the real UI.
 */
import { spawnSync } from 'node:child_process';
import { writeSetting } from '../../services/settingsService.js';
import { getStatus } from '../../services/recording/manager.js';
import { getFfmpegPath } from '../../services/ffmpeg/binaries.js';
import {
  assert, sleep, until, openRecorder, startRecording, newestId, savedAfter, verifyFile,
} from './driver.js';

const text = (app, selector) => app.js(`document.querySelector('${selector}')?.textContent ?? ''`);

export async function countdownAndTimer(app) {
  writeSetting('showCountdown', 'true');
  writeSetting('countdownSeconds', '3');
  await openRecorder(app);
  const base = newestId();
  await app.click('button', 'Start Recording');
  await until(() => text(app, '.countdown__num'), 'countdown overlay', 5000);
  assert(getStatus().state !== 'recording', 'recording began before the countdown ended');
  await until(() => getStatus().state === 'recording', 'recording', 10000);
  const first = await text(app, '.rec-timer');
  await sleep(2500);
  const later = await text(app, '.rec-timer');
  assert(later > first, `timer did not advance (${first} -> ${later})`);
  await app.click('button', 'Stop');
  await savedAfter(base);
  return `countdown shown before capture; timer advanced ${first} -> ${later}`;
}

export async function autoStop(app) {
  writeSetting('autoStopSeconds', '4');
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  const meta = await verifyFile((await savedAfter(base)).filePath);
  assert(meta.durationMs > 3000 && meta.durationMs < 6000, `stopped at ${meta.durationMs}ms, expected ~4000`);
  return `stopped by itself and saved ${meta.durationMs}ms`;
}

function overlayBrightness(path, seconds) {
  const out = spawnSync(getFfmpegPath(), ['-v', 'error', '-ss', String(seconds), '-i', path, '-frames:v', '1',
    '-vf', 'crop=iw/5:ih/5:iw*0.77:ih*0.77,scale=1:1,format=gray', '-f', 'rawvideo', '-'], { windowsHide: true });
  return out.stdout[0];
}

export async function cameraMute(app) {
  await app.click('.card', 'Screen + Webcam');
  await sleep(3000);
  const base = newestId();
  await startRecording(app);
  await sleep(3000);
  await app.click('button', 'Hide cam');
  await sleep(3000);
  await app.click('button', 'Stop');
  const { filePath } = await savedAfter(base);
  await verifyFile(filePath);
  const shown = overlayBrightness(filePath, 1.5);
  const hidden = overlayBrightness(filePath, 4.8);
  assert(hidden < 20, `camera still visible after muting (brightness ${shown} -> ${hidden})`);
  return `overlay brightness ${shown} -> ${hidden} after Hide cam`;
}

export async function playbackAndDetails(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(3000);
  await app.click('button', 'Stop');
  const record = await savedAfter(base);
  await app.click('.navitem', 'Library');
  await app.click('.libitem', record.fileName);
  await until(async () => (await text(app, '.details')).includes('Resolution'), 'file details');
  await app.js("document.querySelector('.libitem__actions button').click()");
  const played = await until(() => app.js(`(() => { const v = document.querySelector('.player__video');
    return v && v.currentTime > 0.5 && !v.error ? v.currentTime : 0; })()`), 'video playback', 20000);
  return `details shown; in-app player advanced to ${played.toFixed(1)}s`;
}
