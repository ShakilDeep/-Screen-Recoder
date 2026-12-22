/**
 * Unit test for the file-safety helpers: Windows-style path comparison, partial
 * naming, atomic output keeping existing files on failure, and the renderer
 * navigation guard. Run with node.
 */
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { samePath, partialPath } from '../../src/main/services/files/paths.js';
import { writeAtomically } from '../../src/main/services/files/atomicOutput.js';
import { isRendererFile } from '../../src/main/security/rendererUrl.js';

assert.ok(samePath('/a/Clip.mp4', '/a/CLIP.MP4', 'win32'), 'Windows paths compare case-insensitively');
assert.ok(samePath('/a/b/../Clip.mp4', '/a/Clip.mp4', 'win32'), 'paths are resolved first');
assert.ok(!samePath('/a/Clip.mp4', '/a/CLIP.MP4', 'linux'), 'other platforms stay case-sensitive');
assert.equal(extname(partialPath('/a/out.mp4')), '.mp4', 'partial keeps the container extension');

const dir = await mkdtemp(join(tmpdir(), 'shakil-safe-'));
const target = join(dir, 'keep.txt');
await writeFile(target, 'original');
await assert.rejects(writeAtomically(target, async (partial) => {
  await writeFile(partial, 'broken');
  throw new Error('boom');
}), /boom/);
assert.equal(await readFile(target, 'utf8'), 'original', 'failure keeps the existing file');
assert.deepEqual(await readdir(dir), ['keep.txt'], 'failure removes the partial');
await writeAtomically(target, (partial) => writeFile(partial, 'new'));
assert.equal(await readFile(target, 'utf8'), 'new', 'success replaces the file');
await rm(dir, { recursive: true, force: true });

const root = 'file:///C:/app/out/renderer/';
assert.ok(isRendererFile(`${root}index.html?view=control`, root));
assert.ok(!isRendererFile('file:///C:/Windows/win.ini', root));
assert.ok(!isRendererFile(`${root}../main/index.js`, root), 'traversal is normalized away');
assert.ok(!isRendererFile('not a url', root));

console.log('PASS file safety: path comparison, atomic output, renderer URL guard');
