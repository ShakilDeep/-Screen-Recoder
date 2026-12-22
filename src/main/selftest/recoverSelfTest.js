/**
 * Automated interrupted-recording recovery self-test (plan 5.4). Env-gated. Opens
 * the renderer in recover mode, which abandons two real partial captures, then
 * finalizes one into a verified library entry and discards the other, asserting
 * the recovered file is real and both leave the recoverable list afterwards.
 */
import { writeFileSync, existsSync, statSync } from 'node:fs';
import { app } from 'electron';
import { openSelfTestWindow } from './window.js';
import { listRecoverable, recoverSession, discardRecoverable } from '../services/recording/recovery.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const has = async (sessionId) => (await listRecoverable()).some((i) => i.sessionId === sessionId);

async function waitForFresh(baseline, count, timeoutMs) {
  const started = Date.now();
  for (;;) {
    const fresh = (await listRecoverable()).filter((i) => !baseline.has(i.sessionId));
    if (fresh.length >= count || Date.now() - started > timeoutMs) return fresh;
    await sleep(1000);
  }
}

export async function runRecoverSelfTest() {
  const out = process.env.SHAKIL_SELFTEST_OUT || '';
  const r = { ok: false, log: [] };
  try {
    const baseline = new Set((await listRecoverable()).map((i) => i.sessionId));
    openSelfTestWindow('recover');
    const fresh = await waitForFresh(baseline, 2, 120000);
    r.found = fresh.length;
    r.log.push(`found ${fresh.length} fresh interrupted recording(s)`);
    if (fresh.length < 2) throw new Error('did not find two interrupted recordings');

    const [a, b] = fresh;
    const rec = await recoverSession(a.sessionId);
    const fileOk = rec.ok && rec.recording && existsSync(rec.recording.filePath) && statSync(rec.recording.filePath).size > 0;
    r.recover = Boolean(fileOk && !(await has(a.sessionId)));
    r.log.push(`recover: ${r.recover ? 'OK verified ' + rec.recording.filePath : 'FAIL ' + (rec.error ?? '')}`);

    await discardRecoverable(b.sessionId);
    r.discard = !(await has(b.sessionId));
    r.log.push(`discard: ${r.discard ? 'OK partial removed' : 'FAIL still listed'}`);

    r.ok = r.recover && r.discard;
  } catch (e) {
    r.error = e.message;
    r.log.push('ERROR ' + e.message);
  }
  if (out) writeFileSync(out, JSON.stringify(r, null, 2));
  console.log(`SELFTEST ${r.ok ? 'PASS' : 'FAIL'} recover: ${r.log.join(' | ')}`);
  app.exit(r.ok ? 0 : 1);
}
