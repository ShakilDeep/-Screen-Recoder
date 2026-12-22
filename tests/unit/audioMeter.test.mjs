/**
 * Unit test for the pure meter dB mapping (plan 3.5). Verifies rmsToPercent maps
 * linear RMS to a dBFS-scaled 0-100 fill: silence floors at 0, full scale caps
 * at 100, and known dB points land correctly. Run: node tests/unit/audioMeter.test.mjs
 */
import assert from 'node:assert/strict';
import { rmsToPercent } from '../../src/renderer/src/features/recording/audioMeter.js';

assert.equal(rmsToPercent(0), 0, 'zero rms is 0%');
assert.equal(rmsToPercent(-0.5), 0, 'negative/invalid rms is 0%');
assert.equal(rmsToPercent(1), 100, 'full-scale rms is 100%');
assert.equal(rmsToPercent(2), 100, 'over-full clamps to 100%');

assert.equal(rmsToPercent(0.001), 0, '-60 dB floors at 0%');
assert.equal(rmsToPercent(0.5), 90, '-6 dB maps to 90%');

const p = rmsToPercent(0.1);
assert.ok(p > 60 && p < 70, `-20 dB maps into the lower-mid range (got ${p})`);

assert.ok(rmsToPercent(0.3) > rmsToPercent(0.1), 'louder rms yields a higher fill');

console.log('PASS audio meter: dB-scaled level mapping is monotonic and bounded');
