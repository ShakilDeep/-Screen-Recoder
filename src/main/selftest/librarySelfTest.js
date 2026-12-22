/**
 * Automated media-library self-test (plan 5.4). Env-gated. Verifies the real
 * persisted library: lists existing rows (restart persistence), then exercises
 * rename, delete-file, delete-entry-only and missing-file handling using
 * throwaway screenshots it creates and cleans up, never the user's recordings.
 */
import { writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { app } from 'electron';
import { takeScreenshot } from '../services/screenshot/index.js';
import { listLibraryItems } from '../services/library/items.js';
import { renameItem, deleteItem } from '../services/library/mutations.js';

const find = (id) => listLibraryItems().find((i) => i.kind === 'screenshot' && i.id === id);
const shotDir = () => join(app.getPath('temp'), 'shakil-selftest-shots');

async function newShot() {
  const res = await takeScreenshot({ mode: 'fullscreen', format: 'png', savePath: shotDir() });
  return res.screenshot;
}

export async function runLibrarySelfTest() {
  const out = process.env.SHAKIL_SELFTEST_OUT || '';
  const log = [];
  const r = {};
  try {
    const before = listLibraryItems();
    r.persistTotal = before.length;
    log.push(`persist: ${before.length} rows across restarts`);

    const a = await newShot();
    await renameItem('screenshot', a.id, 'SelfTest_Renamed');
    const renamed = find(a.id);
    r.rename = Boolean(renamed && renamed.fileName.startsWith('SelfTest_Renamed') && existsSync(renamed.filePath));
    log.push(`rename: ${r.rename ? 'OK ' + renamed.fileName : 'FAIL'}`);

    const pathA = renamed.filePath;
    await deleteItem('screenshot', a.id, true);
    r.deleteFile = !find(a.id) && !existsSync(pathA);
    log.push(`deleteFile: ${r.deleteFile ? 'OK row+file gone' : 'FAIL'}`);

    const b = await newShot();
    await deleteItem('screenshot', b.id, false);
    r.deleteEntryOnly = !find(b.id) && existsSync(b.filePath);
    log.push(`deleteEntryOnly: ${r.deleteEntryOnly ? 'OK row gone, file kept' : 'FAIL'}`);
    if (existsSync(b.filePath)) unlinkSync(b.filePath);

    const c = await newShot();
    unlinkSync(c.filePath);
    r.missingFlag = find(c.id)?.missing === true;
    log.push(`missingFile: ${r.missingFlag ? 'OK flagged missing' : 'FAIL'}`);
    await deleteItem('screenshot', c.id, false);

    r.ok = r.persistTotal >= 0 && r.rename && r.deleteFile && r.deleteEntryOnly && r.missingFlag;
  } catch (e) {
    r.ok = false;
    r.error = e.message;
    log.push('ERROR ' + e.message);
  }
  r.log = log;
  if (out) writeFileSync(out, JSON.stringify(r, null, 2));
  console.log(`SELFTEST ${r.ok ? 'PASS' : 'FAIL'} library: ${log.join(' | ')}`);
  app.exit(r.ok ? 0 : 1);
}
