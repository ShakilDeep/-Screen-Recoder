/**
 * Renderer root for the automated capture self-test window (plan 2.10 / 3.2-3.4).
 * On mount it drives one real recording through the production pipeline: screen
 * video, region, and audio modes — systemaudio, mic, micmuted, mictoggle, mixed
 * (system+mic), and audioonly/audioquality (audio file) — while a 440Hz tone plays.
 */
import { useEffect, useRef, useState } from 'react';
import { CaptureEngine } from '../features/recording/captureEngine.js';
import { buildRecordingOptions } from '../features/recording/buildOptions.js';
import { startTone } from '../features/recording/testTone.js';
import { createLevelMeter } from '../features/recording/audioMeter.js';
import { runCamera } from './cameraSelfTest.js';
import { runShot } from './screenshotSelfTest.js';
import { runRecover } from './recoverSelfTest.js';

const params = new URLSearchParams(window.location.search);
const mode = params.get('mode') || 'fullscreen';
const overrideSecs = Number(params.get('secs')) || 0;
const CAPTURE_MODES = ['fullscreen', 'display', 'window', 'region'];
const AUDIO_MODES = {
  systemaudio: { system: true },
  mic: { mic: true },
  micmuted: { mic: true, muteFromStart: true },
  mictoggle: { mic: true, toggleAt: 2000 },
  micdrop: { mic: true, dropAt: 2000 },
  mixed: { system: true, mic: true },
  audioonly: { mic: true, audioOnly: true },
  audioquality: { mic: true, audioOnly: true, sampleRate: 44100, channels: 1 },
};
const CAMERA_MODES = ['webcam', 'screenwebcam', 'camdrop'];
const cfg = AUDIO_MODES[mode];
const captureMode = cfg ? 'fullscreen' : mode;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function SelfTestView() {
  const [status, setStatus] = useState('starting…');
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const task = mode === 'meter' ? runMeter
      : mode === 'screenshot' ? runShot
        : mode === 'recover' ? runRecover
          : CAMERA_MODES.includes(mode) ? (setter) => runCamera(setter, { mode, overrideSecs })
            : run;
    task(setStatus).catch((e) => setStatus(`error: ${e.message}`));
  }, []);

  return <div style={{ padding: 20, fontFamily: 'monospace' }}>self-test [{mode}]: {status}</div>;
}

async function run(setStatus) {
  if (!cfg && !CAPTURE_MODES.includes(mode)) {
    setStatus('idle (handled in main)');
    return;
  }
  const { displays, windows } = await window.shakil.capture.listSources();
  const source = captureMode === 'window' ? windows[0] : displays[0];
  if (!source) return setStatus('no source');
  const settings = await window.shakil.settings.getAll();
  const region = captureMode === 'region' ? { x: 0, y: 0, width: 640, height: 480 } : undefined;
  const audioOnly = Boolean(cfg?.audioOnly);
  const micDeviceId = cfg?.mic ? await pickInputDevice() : undefined;
  const audio = cfg
    ? { system: Boolean(cfg.system), mic: Boolean(cfg.mic), micDeviceId, sampleRate: cfg.sampleRate, channels: cfg.channels }
    : undefined;
  const options = buildRecordingOptions({
    mode: captureMode, sourceId: audioOnly ? '' : source.id, displayId: source.displayId,
    region, settings, audio, audioOnly, audioFormat: 'm4a',
  });

  const prep = await window.shakil.recording.prepare(options);
  if (!prep.ok) return setStatus(`prepare failed: ${prep.error}`);

  const pending = [];
  const engine = new CaptureEngine({
    onChunk: (bytes) => pending.push(window.shakil.recording.chunk(prep.sessionId, bytes)),
    onError: (err) => setStatus(`capture error: ${err.message}`),
    onAudioEnded: (label) => console.log(`SELFTEST-AUDIO-ENDED ${label}`),
  });
  const dims = await engine.start({
    sourceId: source.id, mode: captureMode, region, frameRate: options.frameRate, audioOnly,
    systemAudio: Boolean(cfg?.system), mic: Boolean(cfg?.mic), micDeviceId, audioBitrate: options.audio.bitrate,
  });
  if (cfg?.muteFromStart) engine.setMicMuted(true);
  await window.shakil.recording.started(prep.sessionId);
  setStatus('recording…');
  const tone = cfg ? startTone() : null;
  const totalMs = overrideSecs ? overrideSecs * 1000 : cfg?.toggleAt || cfg?.dropAt ? 4000 : 3000;
  if (cfg?.toggleAt) {
    await sleep(cfg.toggleAt);
    engine.setMicMuted(true);
    console.log('SELFTEST-MIC-TOGGLE muted mid-recording');
    await sleep(totalMs - cfg.toggleAt);
  } else if (cfg?.dropAt) {
    await sleep(cfg.dropAt);
    engine.micTrack?.dispatchEvent(new Event('ended'));
    engine.micTrack?.stop();
    console.log('SELFTEST-MIC-DROP stopped mic track mid-recording (simulated disconnect)');
    await sleep(totalMs - cfg.dropAt);
  } else {
    await sleep(totalMs);
  }
  tone?.stop();

  await window.shakil.recording.stop(prep.sessionId);
  await engine.stop();
  await Promise.allSettled(pending);
  const res = await window.shakil.recording.finalize(prep.sessionId, {
    durationMs: totalMs, width: dims.width, height: dims.height,
  });
  setStatus(res.ok ? `done: ${res.recording.filePath}` : `finalize failed: ${res.error}`);
}

async function runMeter(setStatus) {
  setStatus('metering…');
  const deviceId = await pickInputDevice();
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: deviceId ? { deviceId: { exact: deviceId } } : true,
  });
  const track = stream.getAudioTracks()[0];
  const meter = createLevelMeter(stream);
  const sample = async (ms) => {
    let max = 0;
    const until = Date.now() + ms;
    while (Date.now() < until) {
      max = Math.max(max, meter.read().rms);
      await sleep(30);
    }
    return max;
  };
  track.enabled = false;
  const rmsMuted = await sample(600);
  track.enabled = true;
  const tone = startTone(440, 0.5);
  const rmsLive = await sample(1200);
  tone.stop();
  meter.stop();
  stream.getTracks().forEach((t) => t.stop());
  const ok = rmsLive > rmsMuted * 3 && rmsLive > 0.001;
  console.log(`SELFTEST-METER-RESULT ${JSON.stringify({ rmsMuted, rmsLive, ok })}`);
  console.log(ok ? `SELFTEST PASS meter: live=${rmsLive.toFixed(4)} muted=${rmsMuted.toFixed(4)}`
    : `SELFTEST FAIL meter: live=${rmsLive.toFixed(4)} muted=${rmsMuted.toFixed(4)}`);
  setStatus(ok ? 'done' : 'fail');
}

async function pickInputDevice() {
  const unlock = await navigator.mediaDevices.getUserMedia({ audio: true });
  unlock.getTracks().forEach((t) => t.stop());
  const devices = await navigator.mediaDevices.enumerateDevices();
  const inputs = devices.filter((d) => d.kind === 'audioinput' && d.deviceId);
  const chosen = inputs.find((d) => d.deviceId !== 'default' && d.deviceId !== 'communications') ?? inputs[0];
  console.log(`SELFTEST-MIC-DEVICE id=${chosen?.deviceId?.slice(0, 12)}… label="${chosen?.label}" default=${chosen?.deviceId === 'default'}`);
  return chosen?.deviceId;
}
