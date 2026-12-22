/**
 * Data-protection checks used by the processing self-test: a rejected or failed
 * export must leave sources and existing files untouched, and renaming must not
 * overwrite another file.
 */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { renameItem } from '../services/library/mutations.js';
import { listRecordings } from '../database/repositories/recordingsRepo.js';
import { OPERATIONS, JOB_STATUS } from '../../shared/constants/processing.js';

export async function checkFileSafety({ dir, src, runJob }) {
  const original = await readFile(src);
  const same = await runJob({
    operation: OPERATIONS.CONVERT, sources: [src], destinationPath: src.toUpperCase(), format: 'mp4',
  });
  if (same.status !== JOB_STATUS.FAILED) throw new Error('export onto its own source was accepted');
  if (!original.equals(await readFile(src))) throw new Error('source changed by a rejected export');

  const corrupt = join(dir, 'corrupt.mp4');
  const keep = join(dir, 'keep.mp4');
  await writeFile(corrupt, 'not media');
  await writeFile(keep, 'precious');
  const failed = await runJob({
    operation: OPERATIONS.CONVERT, sources: [corrupt], destinationPath: keep, format: 'mp4',
  });
  if (failed.status !== JOB_STATUS.FAILED) throw new Error('corrupt source did not fail');
  if ((await readFile(keep, 'utf8')) !== 'precious') throw new Error('existing file damaged by a failed export');
  if ((await readdir(dir)).some((n) => n.includes('.partial-'))) throw new Error('partial file left behind');

  const [first, second] = listRecordings().filter((r) => r.fileName.endsWith('.mp4'));
  const refused = await renameItem('video', first.id, second.fileName).then(() => false, () => true);
  if (!refused) throw new Error('rename overwrote an existing file');
  console.log('SELFTEST-SAFETY source, existing files and rename targets protected');
}
