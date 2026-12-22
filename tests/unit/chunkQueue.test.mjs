/**
 * Unit test for the chunk queue: failures surface exactly once, further chunks
 * are ignored, the in-flight byte bound trips, and drain waits for writes. Run
 * with node.
 */
import assert from 'node:assert/strict';
import { createChunkQueue } from '../../src/renderer/src/features/recording/chunkQueue.js';

const failures = [];
const onFailure = (m) => failures.push(m);

const ok = createChunkQueue({ send: async () => ({ ok: true }), onFailure });
ok.push(new Uint8Array(10));
await ok.drain();
assert.equal(ok.size(), 0);
assert.equal(failures.length, 0);

const broken = createChunkQueue({ send: async () => { throw new Error('ENOSPC'); }, onFailure });
broken.push(new Uint8Array(10));
broken.push(new Uint8Array(10));
await broken.drain();
assert.equal(failures.length, 1, 'write failure reported once');

const slow = createChunkQueue({ send: () => new Promise(() => {}), onFailure, limit: 25 });
for (let i = 0; i < 100; i += 1) slow.push(new Uint8Array(10));
assert.equal(failures.length, 2, 'bound exceeded is reported');
assert.equal(slow.size(), 3, 'no further chunks are held after failing');

console.log('PASS chunk queue: bounded, fails once, drains');
