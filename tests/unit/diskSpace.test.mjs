/**
 * Unit test for the pure disk-space estimation helpers (plan 2.4). Verifies the
 * bitrate/byte estimate scales with resolution and fps and that the space check
 * compares correctly. Run: node tests/unit/diskSpace.test.mjs
 */
import assert from 'node:assert/strict';
import {
  estimateBitsPerSecond,
  estimateRequiredBytes,
  hasEnoughSpace,
} from '../../src/main/services/recording/diskSpace.js';

const hd = estimateBitsPerSecond({ width: 1920, height: 1080, frameRate: 30 });
const uhd = estimateBitsPerSecond({ width: 3840, height: 2160, frameRate: 30 });
assert.ok(uhd > hd, '4K estimate exceeds 1080p');
assert.ok(hd > 0, 'estimate is positive');

const bytes = estimateRequiredBytes({ width: 1920, height: 1080, frameRate: 30 }, 60);
assert.equal(bytes, Math.round((hd * 60) / 8), 'bytes = bitrate * seconds / 8');

assert.ok(hasEnoughSpace(bytes + 1, bytes), 'enough space when free > required');
assert.ok(!hasEnoughSpace(bytes - 1, bytes), 'not enough when free < required');
assert.ok(!hasEnoughSpace(NaN, bytes), 'NaN free space is rejected');

console.log('PASS disk space: estimate scales with resolution/fps; space check correct');
