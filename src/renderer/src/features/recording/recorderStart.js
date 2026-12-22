/**
 * Starts the live recording: builds options from settings, prepares the session
 * in main, runs the countdown, drives the CaptureEngine and streams encoded
 * chunks over IPC. Failures cancel the session and report the reason.
 */
import { useRecordingStore as store } from '../../store/recordingStore.js';
import { CaptureEngine } from './captureEngine.js';
import { buildRecordingOptions } from './buildOptions.js';
import { autoStopDelayMs } from './autoStop.js';
import { createChunkQueue } from './chunkQueue.js';
import { live, stopRecording, haltRecording } from './recorderController.js';

let starting = false;

export async function startRecording(request) {
  if (starting || live.sessionId) return;
  starting = true;
  try {
    await beginSession(request);
  } finally {
    starting = false;
  }
}

async function beginSession(request) {
  const { source, mode, region, audio, audioOnly, audioFormat, webcamOnly, screenWebcam, camera, overlay } = request;
  store.getState().setError(null);
  const settings = await window.shakil.settings.getAll();
  const options = buildRecordingOptions({
    mode, sourceId: source?.id, displayId: source?.displayId, region, settings, audio, audioOnly, audioFormat,
    webcamOnly, screenWebcam, camera, overlay,
  });
  const prep = await window.shakil.recording.prepare(options);
  if (!prep.ok) return store.getState().setError(prep.error);
  live.sessionId = prep.sessionId;
  await runCountdown(options.countdownSeconds);
  live.queue = createChunkQueue({
    send: (bytes) => window.shakil.recording.chunk(prep.sessionId, bytes),
    onFailure: haltRecording,
  });
  const warn = (message) => store.getState().setError(message);
  live.engine = new CaptureEngine({
    onAudioEnded: () => warn('An audio device disconnected. Recording continues without it.'),
    onCameraEnded: () => warn('The camera disconnected. Screen recording continues.'),
    onChunk: (bytes) => live.queue?.push(bytes),
    onError: (err) => store.getState().setError(err.message),
    onVideoEnded: () => haltRecording('Recording stopped: the captured source is no longer available.'),
  });
  try {
    live.dims = await live.engine.start({
      sourceId: source?.id, mode, region, frameRate: options.frameRate, audioOnly: options.audioOnly,
      systemAudio: options.audio.system, mic: options.audio.mic, micDeviceId: options.audio.micDeviceId,
      audioBitrate: options.audio.bitrate,
      camera: options.camera || null, screenCamera: options.screenWebcam, overlay: options.overlay,
    });
    store.getState().setMicMuted(false);
    store.getState().setCameraMuted(false);
    await window.shakil.recording.started(prep.sessionId);
    const delay = autoStopDelayMs(options.autoStopSeconds);
    if (delay > 0) live.autoStop = setTimeout(stopRecording, delay);
  } catch (err) {
    store.getState().setError(err.message);
    await live.engine.stop();
    await window.shakil.recording.cancel(prep.sessionId);
    live.sessionId = null;
  }
}

function runCountdown(seconds) {
  if (!seconds) return Promise.resolve();
  return new Promise((resolve) => {
    let remaining = seconds;
    store.getState().setCountdown(remaining);
    const timer = setInterval(() => {
      remaining -= 1;
      store.getState().setCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        resolve();
      }
    }, 1000);
  });
}
