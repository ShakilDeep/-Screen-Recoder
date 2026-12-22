/**
 * Writes an output file safely: the producer targets a partial sibling, which
 * replaces the destination only after it succeeds. A failure removes only the
 * partial, so sources and pre-existing files are never deleted.
 */
import { rename, rm } from 'node:fs/promises';
import { partialPath } from './paths.js';

export async function writeAtomically(finalPath, produce) {
  const partial = partialPath(finalPath);
  try {
    const result = await produce(partial);
    await rename(partial, finalPath);
    return result;
  } catch (err) {
    await rm(partial, { force: true }).catch(() => {});
    throw err;
  }
}
