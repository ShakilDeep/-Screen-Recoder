/**
 * Renderer self-test routine for the webcam milestone (plan 4.4). Drives one
 * real recording through the production pipeline for webcam-only, screen+webcam
 * picture-in-picture, and a mid-recording camera-disconnect case, then finalizes
 * so the main harness can FFprobe-verify the genuine output. Logs SELFTEST PASS.
 */
import { CaptureEngine } from '../features/recording/captureEngine.js';
import { buildRecordingOptions } from '../features/recording/buildOptions.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pickCamera() {
  const unlock = await navigator.mediaDevices.getUserMedia({ video: true });
  unlock.getTracks().forEach((t) => t.stop());
  const devices = await navigator.mediaDevices.enumerateDevices();
  const cam = devices.find((d) => d.kind === 'videoinput' && d.deviceId);
  console.log(`SELFTEST-CAMERA id=${cam?.deviceId?.slice(0, 12)}… label="${cam?.label}"`);
  return cam?.deviceId;
}

export async function runCamera(setStatus, { mode, overrideSecs }) {
  const deviceId = await pickCamera();
  if (!deviceId) {
    console.log(`SELFTEST FAIL ${mode}: no camera device`);
    return setStatus('no camera');
  }
  const screenWebcam = mode === 'screenwebcam';
  const settings = await window.shakil.settings.getAll();
  const source = screenWebcam ? (await window.shakil.capture.listSources()).displays[0] : null;
  if (screenWebcam && !source) return setStatus('no source');

  const camera = { deviceId, width: 1280, height: 720, frameRate: 30 };
  const overlay = screenWebcam ? { position: 'bottom-right', sizePct: 0.25 } : undefined;
  const options = buildRecordingOptions({
    mode: 'fullscreen', sourceId: source?.id, displayId: source?.displayId, settings,
    webcamOnly: !screenWebcam, screenWebcam, camera, overlay,
  });

  const prep = await window.shakil.recording.prepare(options);
  if (!prep.ok) return setStatus(`prepare failed: ${prep.error}`);

  const pending = [];
  const engine = new CaptureEngine({
    onChunk: (bytes) => pending.push(window.shakil.recording.chunk(prep.sessionId, bytes)),
    onError: (err) => console.log(`SELFTEST-CAMERA-ERROR ${err.message}`),
  });
  const dims = await engine.start({
    sourceId: source?.id, mode: 'fullscreen', frameRate: options.frameRate, audioOnly: false,
    systemAudio: false, mic: false, audioBitrate: options.audio.bitrate,
    camera, screenCamera: screenWebcam, overlay,
  });
  await window.shakil.recording.started(prep.sessionId);
  setStatus('recording…');

  const totalMs = overrideSecs ? overrideSecs * 1000 : 3000;
  if (mode === 'camdrop') {
    await sleep(1500);
    engine.cameraTrack?.stop();
    console.log('SELFTEST-CAMERA-DROP stopped camera track mid-recording (simulated disconnect)');
    await sleep(Math.max(0, totalMs - 1500));
  } else {
    await sleep(totalMs);
  }

  await window.shakil.recording.stop(prep.sessionId);
  await engine.stop();
  await Promise.allSettled(pending);
  const res = await window.shakil.recording.finalize(prep.sessionId, {
    durationMs: totalMs, width: dims.width, height: dims.height,
  });
  console.log(res.ok
    ? `SELFTEST PASS ${mode}: ${res.recording.filePath} ${res.recording.width}x${res.recording.height}`
    : `SELFTEST FAIL ${mode}: ${res.error}`);
  setStatus(res.ok ? `done: ${res.recording.filePath}` : `finalize failed: ${res.error}`);
}
