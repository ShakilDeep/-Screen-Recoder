/**
 * Scenarios for starting a recording: a capture that fails to start must release
 * every opened device and leave the app able to record, and a double click on
 * Start must create only one session.
 */
import { getStatus } from '../../services/recording/manager.js';
import {
  assert, sleep, until, openRecorder, newestId, savedAfter, verifyFile,
} from './driver.js';

export async function startFailure(app) {
  await openRecorder(app);
  await app.js(`(() => { const box = [...document.querySelectorAll('.audiorow__toggle')]
    .find((l) => l.textContent.includes('Microphone')).querySelector('input'); if (!box.checked) box.click(); })()`);
  await sleep(1500);
  await app.js(`(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    window.opened = []; window.realMedia = real;
    navigator.mediaDevices.getUserMedia = async (c) => {
      if (c.video) throw new Error('screen capture refused');
      const stream = await real(c); window.opened.push(...stream.getTracks()); return stream;
    };
  })()`);
  await app.click('button', 'Start Recording');
  await until(async () => (await app.errorText()).includes('refused'), 'the failure message');
  await sleep(1000);
  const open = await app.js("window.opened.filter((t) => t.readyState === 'live').length");
  assert(open === 0, `${open} device track(s) left open after a failed start`);
  assert(getStatus().state === 'idle', `state ${getStatus().state} after a failed start`);
  return 'failed start released the microphone and returned to idle';
}

export async function doubleStart(app) {
  await openRecorder(app);
  const base = newestId();
  await app.js(`(() => { const b = [...document.querySelectorAll('button')]
    .find((e) => e.textContent.includes('Start Recording')); b.click(); b.click(); })()`);
  await until(() => getStatus().state === 'recording', 'recording', 20000);
  await sleep(2500);
  assert(!(await app.errorText()), `error shown: ${await app.errorText()}`);
  await app.click('button', 'Stop');
  await verifyFile((await savedAfter(base)).filePath);
  await until(() => getStatus().state !== 'recording', 'session end');
  return 'double click produced one clean recording';
}
