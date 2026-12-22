/**
 * Robustness scenarios for failures: FFmpeg failing at finalize, the output
 * folder disappearing or being unusable, and a crashed renderer. The capture
 * must stay recoverable and then recover into a decodable file.
 */
import { rm, writeFile } from 'node:fs/promises';
import { readSetting, writeSetting } from '../../services/settingsService.js';
import { getFfprobePath } from '../../services/ffmpeg/binaries.js';
import { getStatus } from '../../services/recording/manager.js';
import { listRecoverable, recoverSession } from '../../services/recording/recovery.js';
import { assert, sleep, until, openRecorder, startRecording, newestId, verifyFile } from './driver.js';

async function recoverOne(before) {
  const item = await until(
    async () => (await listRecoverable()).find((r) => !before.has(r.sessionId)), 'a recoverable capture');
  const result = await recoverSession(item.sessionId);
  assert(result.ok, `recovery failed: ${result.error}`);
  const meta = await verifyFile(result.recording.filePath);
  return { meta, path: result.recording.filePath };
}

const known = async () => new Set((await listRecoverable()).map((r) => r.sessionId));

async function recordThenBreak(app, breakIt) {
  await openRecorder(app);
  const before = await known();
  const base = newestId();
  await startRecording(app);
  await sleep(3000);
  assert((await listRecoverable()).length === before.size, 'live session is listed as recoverable');
  await breakIt();
  await app.click('button', 'Stop');
  await until(async () => (await app.errorText()) && getStatus().state === 'idle', 'an error message');
  assert(newestId() === base, 'a failed recording was reported as saved');
  return before;
}

export async function ffmpegFailure(app) {
  const before = await recordThenBreak(app, async () => { process.env.SHAKIL_FFMPEG = getFfprobePath(); });
  delete process.env.SHAKIL_FFMPEG;
  const { meta } = await recoverOne(before);
  return `finalize failure reported, capture kept and recovered (${meta.durationMs}ms)`;
}

export async function outputGone(app) {
  const folder = readSetting('savePath');
  const before = await recordThenBreak(app, async () => {
    await rm(folder, { recursive: true, force: true });
    await writeFile(folder, 'not a folder');
  });
  const { meta, path } = await recoverOne(before);
  assert(!path.startsWith(folder), 'recovered into the broken folder');
  return `output folder lost; recovered ${meta.durationMs}ms into the Videos folder`;
}

export async function outputUnusable(app) {
  const file = `${readSetting('savePath')}.blocked`;
  await writeFile(file, 'x');
  writeSetting('savePath', file);
  await openRecorder(app);
  await app.click('button', 'Start Recording');
  const message = await until(() => app.errorText(), 'a preparation error');
  assert(getStatus().state === 'idle', 'session started against an unusable folder');
  return `start refused: ${message.slice(0, 80)}`;
}

export async function rendererCrash(app) {
  await openRecorder(app);
  const before = await known();
  await startRecording(app);
  await sleep(3500);
  app.window.webContents.forcefullyCrashRenderer();
  await until(() => getStatus().state === 'idle', 'session release');
  const { meta } = await recoverOne(before);
  return `renderer crash released the session; recovered ${meta.durationMs}ms`;
}

export async function mainCrash(app) {
  await openRecorder(app);
  await startRecording(app);
  await sleep(5000);
  console.log('SELFTEST-CRASHING main process mid-recording');
  process.crash();
}

export async function afterCrash() {
  const items = await listRecoverable();
  assert(items.length === 1, `expected one recoverable capture, found ${items.length}`);
  const { meta } = await recoverOne(new Set());
  assert((await listRecoverable()).length === 0, 'capture still listed after recovery');
  return `after app crash: recovered ${meta.durationMs}ms, decodes fully`;
}
