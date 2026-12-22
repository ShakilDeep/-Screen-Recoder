/**
 * The one live recording of this renderer. It lives outside React so changing
 * pages never orphans the capture engine: stop, pause, mute and the events from
 * hotkeys and the control panel work from anywhere in the app.
 */
import { useRecordingStore as store } from '../../store/recordingStore.js';
import { STATES } from '../../../../shared/constants/recordingStates.js';

export const live = {
  engine: null, sessionId: null, queue: null, autoStop: null, dims: { width: 1920, height: 1080 },
};

export async function stopRecording() {
  const id = live.sessionId;
  if (!id) return;
  live.sessionId = null;
  clearTimeout(live.autoStop);
  await window.shakil.recording.stop(id);
  await live.engine?.stop();
  await live.queue?.drain();
  live.queue = null;
  const elapsed = Math.max(300, store.getState().elapsedMs);
  const res = await window.shakil.recording.finalize(id, { durationMs: elapsed, ...live.dims });
  if (!res.ok) store.getState().setError(res.error);
}

export const haltRecording = (message) => stopRecording().then(() => store.getState().setError(message));

export function toggleMic() {
  const muted = !store.getState().micMuted;
  live.engine?.setMicMuted(muted);
  store.getState().setMicMuted(muted);
}

export function toggleCamera() {
  const muted = !store.getState().cameraMuted;
  live.engine?.setCameraMuted(muted);
  store.getState().setCameraMuted(muted);
}

export async function togglePause() {
  const id = live.sessionId;
  if (!id) return;
  if (store.getState().state === STATES.RECORDING) {
    live.engine?.pause();
    await window.shakil.recording.pause(id);
  } else if (store.getState().state === STATES.PAUSED) {
    live.engine?.resume();
    await window.shakil.recording.resume(id);
  }
}

export function handleRecorderEvent(ev) {
  if (ev.type !== 'action') return;
  if (ev.action === 'stop') {
    if (ev.reason) haltRecording(ev.reason);
    else stopRecording();
  } else if (ev.action === 'pause') {
    if (store.getState().state === STATES.RECORDING) togglePause();
  } else if (ev.action === 'toggle-pause') togglePause();
  else if (ev.action === 'toggle-mic') toggleMic();
}
