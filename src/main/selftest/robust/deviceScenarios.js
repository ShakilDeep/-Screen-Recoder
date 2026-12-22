/**
 * Robustness scenarios for UI and device changes during a recording: leaving
 * the page, losing the microphone or camera, and webcam-only capture through
 * the real page.
 */
import {
  sleep, until, openRecorder, startRecording, newestId, savedAfter, verifyFile,
} from './driver.js';

export async function navigateAway(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(2000);
  await app.click('.navitem', 'Library');
  await sleep(1000);
  await app.click('.navitem', 'Home');
  await app.click('.card', 'Screen Only');
  await sleep(1000);
  await app.click('button', 'Stop');
  const meta = await verifyFile((await savedAfter(base)).filePath);
  return `left the page and came back; Stop saved ${meta.durationMs}ms`;
}

export async function panelStopElsewhere(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(2000);
  await app.click('.navitem', 'Settings');
  await app.js("window.shakil.recording.action('stop')");
  const meta = await verifyFile((await savedAfter(base)).filePath);
  return `control-panel Stop from another page saved ${meta.durationMs}ms`;
}

const spyOnDevices = (app) => app.js(`(() => {
  const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  window.spied = [];
  navigator.mediaDevices.getUserMedia = async (c) => {
    const stream = await real(c);
    window.spied.push(...stream.getTracks());
    return stream;
  };
})()`);

async function loseDevice(app, card, kind, expected) {
  await app.click('.card', card);
  await until(() => app.js("Boolean(document.querySelector('.srccard--active'))"), 'a selected source', 20000);
  await sleep(2500);
  await spyOnDevices(app);
  const base = newestId();
  await startRecording(app);
  await sleep(2500);
  await app.js(`(() => { const t = window.spied.filter((x) => x.kind === '${kind}' && x.label
    && x.readyState === 'live').at(-1); t.stop(); t.dispatchEvent(new Event('ended')); })()`);
  await until(async () => (await app.errorText()).includes(expected), `message "${expected}"`);
  await sleep(1500);
  await app.click('button', 'Stop');
  return verifyFile((await savedAfter(base)).filePath);
}

export async function microphoneLost(app) {
  await app.js("window.shakil.settings.getAll()");
  await app.click('.card', 'Screen Only');
  await app.js(`(() => { const box = [...document.querySelectorAll('label')]
    .find((l) => l.textContent.includes('Microphone'))?.querySelector('input[type=checkbox]');
    if (box && !box.checked) box.click(); })()`);
  await app.click('.navitem', 'Home');
  const meta = await loseDevice(app, 'Screen Only', 'audio', 'audio device disconnected');
  return `microphone track ended; user warned, saved ${meta.durationMs}ms`;
}

export async function cameraLost(app) {
  const meta = await loseDevice(app, 'Screen + Webcam', 'video', 'camera disconnected');
  return `overlay camera track ended; user warned, saved ${meta.durationMs}ms`;
}

export async function webcamOnly(app) {
  await app.click('.card', 'Webcam Only');
  await sleep(3000);
  const base = newestId();
  await startRecording(app);
  await sleep(3000);
  await app.click('button', 'Stop');
  const meta = await verifyFile((await savedAfter(base)).filePath);
  return `webcam-only via the real page saved ${meta.width}x${meta.height} ${meta.durationMs}ms`;
}
