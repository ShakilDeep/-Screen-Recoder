/**
 * Unit test for the renderer time/size formatters (plan 2.7/2.8). Verifies the
 * timer string and human byte sizes used by the controls and library. Pure.
 * Run: node tests/unit/formatTime.test.mjs
 */
import assert from 'node:assert/strict';
import { formatTime, formatBytes } from '../../src/renderer/src/features/recording/formatTime.js';

assert.equal(formatTime(0), '00:00', 'zero formats as mm:ss');
assert.equal(formatTime(65000), '01:05', 'minutes and seconds');
assert.equal(formatTime(3_725_000), '1:02:05', 'past an hour shows hours');
assert.equal(formatTime(-500), '00:00', 'negative clamps to zero');

assert.equal(formatBytes(512), '512 B');
assert.equal(formatBytes(2048), '2.0 KB');
assert.equal(formatBytes(5 * 1024 * 1024), '5.0 MB');

console.log('PASS formatters: timer string and byte sizes correct');
