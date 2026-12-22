/**
 * Renderer self-test for interrupted-recording recovery (plan 5.2 / 5.4). Drives
 * two real short screen captures through the production pipeline but, instead of
 * finalizing, abandons each so a genuine partial capture plus its sidecar are
 * left on disk — the exact artifact a crashed session leaves. The main harness
 * then finalizes one and discards the other.
 */
import { CaptureEngine } from '../features/recording/captureEngine.js';
import { buildRecordingOptions } from '../features/recording/buildOptions.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function captureThenAbandon(source, settings, ms) {
  const options = buildRecordingOptions({
    mode: 'fullscreen', sourceId: source.id, displayId: source.displayId, settings,
  });
  const prep = await window.shakil.recording.prepare(options);
  if (!prep.ok) throw new Error(`prepare failed: ${prep.error}`);
  const pending = [];
  const engine = new CaptureEngine({
    onChunk: (bytes) => pending.push(window.shakil.recording.chunk(prep.sessionId, bytes)),
    onError: () => {},
  });
  await engine.start({ sourceId: source.id, mode: 'fullscreen', frameRate: options.frameRate });
  await window.shakil.recording.started(prep.sessionId);
  await sleep(ms);
  await engine.stop();
  await Promise.allSettled(pending);
  await window.shakil.recording.abandon(prep.sessionId);
  console.log(`SELFTEST-RECOVER-READY ${prep.sessionId}`);
  return prep.sessionId;
}

export async function runRecover(setStatus) {
  try {
    const { displays } = await window.shakil.capture.listSources();
    const source = displays[0];
    if (!source) return setStatus('no source');
    const settings = await window.shakil.settings.getAll();
    setStatus('capturing partial 1…');
    await captureThenAbandon(source, settings, 2000);
    setStatus('capturing partial 2…');
    await captureThenAbandon(source, settings, 1500);
    console.log('SELFTEST-RECOVER-DONE both partials abandoned');
    setStatus('abandoned two partials');
  } catch (err) {
    console.log(`SELFTEST FAIL recover: ${err.message}`);
    setStatus(`fail: ${err.message}`);
  }
}
