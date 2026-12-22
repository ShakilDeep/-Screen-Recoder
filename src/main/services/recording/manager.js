/**
 * Recording manager: the single authority over the session state machine. Guards
 * against concurrent sessions, drives preparing→recording→stopping→finalizing
 * transitions, writes encoded chunks to the temp sink, and runs finalization.
 * Capture itself runs in the renderer; this owns orchestration and persistence.
 */
import { rm } from 'node:fs/promises';
import { STATES, canTransition } from '../../../shared/constants/recordingStates.js';
import { prepareSession } from './preparation.js';
import { finalizeRecording } from './finalize.js';
import { ChunkSink } from './chunkSink.js';
import { RecordingClock } from './clock.js';
import { broadcastEvent } from './broadcast.js';
import { startTicker, beginEffects, endEffects, shutdownEffects } from './sessionEffects.js';
import { notify } from '../notifications.js';

let state = STATES.IDLE;
let session = null;
let sink = null;
const clock = new RecordingClock();

export function getStatus() {
  return { state, sessionId: session?.sessionId ?? null, elapsedMs: clock.elapsedMs() };
}

function go(next) {
  if (!canTransition(state, next)) throw new Error(`Invalid transition ${state} -> ${next}`);
  state = next;
  broadcastEvent({ type: 'state', ...getStatus() });
}

export async function prepare(options) {
  if (state === STATES.COMPLETED || state === STATES.FAILED) go(STATES.IDLE);
  if (state !== STATES.IDLE) {
    return { ok: false, sessionId: '', tempPath: '', error: 'A recording is already in progress.' };
  }
  go(STATES.PREPARING);
  try {
    session = await prepareSession(options);
    sink = new ChunkSink(session.tempPath);
    return { ok: true, sessionId: session.sessionId, tempPath: session.tempPath, error: null };
  } catch (err) {
    await teardown(true);
    go(STATES.FAILED);
    go(STATES.IDLE);
    return { ok: false, sessionId: '', tempPath: '', error: err.message };
  }
}

export function started(sessionId) {
  requireSession(sessionId);
  go(STATES.RECORDING);
  clock.start();
  startTicker(() => clock.elapsedMs());
  beginEffects([session.tempPath, session.options.savePath]);
  return { ok: true, state };
}

export async function writeChunk(sessionId, bytes) {
  if (!sink || session?.sessionId !== sessionId) return { ok: false, bytes: 0 };
  const total = await sink.write(bytes);
  return { ok: true, bytes: total };
}

export function pause(sessionId) {
  requireSession(sessionId);
  go(STATES.PAUSED);
  clock.pause();
  return { ok: true, state };
}

export function resume(sessionId) {
  requireSession(sessionId);
  go(STATES.RECORDING);
  clock.resume();
  return { ok: true, state };
}

export function stop(sessionId) {
  requireSession(sessionId);
  go(STATES.STOPPING);
  return { ok: true, state };
}

export async function finalize(sessionId, reported) {
  requireSession(sessionId);
  go(STATES.FINALIZING);
  try {
    await sink.close();
    const recording = await finalizeRecording(session, reported);
    go(STATES.COMPLETED);
    broadcastEvent({ type: 'completed', recording });
    notify('Recording saved', recording.fileName);
    await teardown(false);
    go(STATES.IDLE);
    return { ok: true, recording, error: null };
  } catch (err) {
    go(STATES.RECOVERABLE);
    await teardown(true);
    go(STATES.FAILED);
    go(STATES.IDLE);
    return { ok: false, recording: null, error: err.message };
  }
}

export async function abandon(sessionId) {
  requireSession(sessionId);
  if (canTransition(state, STATES.RECOVERABLE)) go(STATES.RECOVERABLE);
  if (sink) await sink.close().catch(() => {});
  await teardown(true);
  go(STATES.IDLE);
  return { ok: true, state };
}

export async function cancel(sessionId) {
  if (session && session.sessionId !== sessionId) return { ok: false };
  await teardown(false);
  if (state !== STATES.IDLE) {
    if (canTransition(state, STATES.FAILED)) go(STATES.FAILED);
    go(STATES.IDLE);
  }
  return { ok: true };
}

export function shutdownRecording() {
  shutdownEffects();
  sink?.destroy();
}

function requireSession(sessionId) {
  if (!session || session.sessionId !== sessionId) throw new Error('Unknown recording session.');
}

async function teardown(keepTemp) {
  endEffects();
  const tempPath = session?.tempPath;
  if (sink) {
    sink.destroy();
    sink = null;
  }
  clock.reset();
  session = null;
  if (!keepTemp && tempPath) {
    await rm(tempPath, { force: true }).catch(() => {});
    await rm(`${tempPath}.json`, { force: true }).catch(() => {});
  }
}
