/**
 * Recovery of interrupted recordings (plan 5.2, recoverable state). Scans the
 * temp folder for leftover session sidecars whose partial capture file still
 * exists, and lets the caller finalize one into a verified library entry or
 * discard it. Finalize reuses the normal FFmpeg+FFprobe gate, so nothing is
 * reported recovered until it verifies. Discard only ever removes temp files.
 */
import { access, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { constants, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { app } from 'electron';
import { finalizeRecording } from './finalize.js';
import { recoveryDirs } from './tempPaths.js';
import { getStatus } from './manager.js';

async function readSidecars() {
  const active = getStatus().sessionId;
  const found = [];
  for (const dir of recoveryDirs()) {
    const names = await readdir(dir).catch(() => []);
    for (const name of names.filter((n) => n.endsWith('.webm.json'))) {
      const sidecarPath = join(dir, name);
      try {
        const session = JSON.parse(await readFile(sidecarPath, 'utf8'));
        if (session?.sessionId && session?.tempPath && session.sessionId !== active) {
          found.push({ sidecarPath, session });
        }
      } catch {
        continue;
      }
    }
  }
  return found;
}

async function withUsableOutput(session) {
  try {
    await mkdir(session.options.savePath, { recursive: true });
    await access(session.options.savePath, constants.W_OK);
    return session;
  } catch {
    return { ...session, options: { ...session.options, savePath: app.getPath('videos') } };
  }
}

export async function listRecoverable() {
  const sidecars = await readSidecars();
  return sidecars
    .filter(({ session }) => existsSync(session.tempPath) && statSync(session.tempPath).size > 0)
    .map(({ session }) => ({
      sessionId: session.sessionId,
      baseName: session.baseName,
      startedAt: session.startedAt ?? 0,
      sizeBytes: statSync(session.tempPath).size,
    }))
    .sort((a, b) => b.startedAt - a.startedAt);
}

async function findBySession(sessionId) {
  return (await readSidecars()).find((s) => s.session.sessionId === sessionId) ?? null;
}

export async function recoverSession(sessionId) {
  const entry = await findBySession(sessionId);
  if (!entry || !existsSync(entry.session.tempPath)) {
    return { ok: false, recording: null, error: 'No recoverable recording was found.' };
  }
  try {
    const recording = await finalizeRecording(await withUsableOutput(entry.session), { durationMs: 0, width: 0, height: 0 });
    await rm(entry.sidecarPath, { force: true }).catch(() => {});
    return { ok: true, recording, error: null };
  } catch (err) {
    return { ok: false, recording: null, error: err.message };
  }
}

export async function discardRecoverable(sessionId) {
  const entry = await findBySession(sessionId);
  if (!entry) return { ok: true };
  await rm(entry.session.tempPath, { force: true }).catch(() => {});
  await rm(entry.sidecarPath, { force: true }).catch(() => {});
  return { ok: true };
}
