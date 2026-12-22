/**
 * Unit test for the recording clock (plan 2.7). Verifies elapsed time reflects
 * real time from capture start and excludes paused spans, proving the timer is
 * not fabricated. Uses an injected clock. Run: node tests/unit/recordingClock.test.mjs
 */
import assert from 'node:assert/strict';
import { RecordingClock } from '../../src/main/services/recording/clock.js';

let t = 1000;
const clock = new RecordingClock(() => t);

assert.equal(clock.elapsedMs(), 0, 'no elapsed time before start');

clock.start();
t = 4000;
assert.equal(clock.elapsedMs(), 3000, '3s of real elapsed time');

clock.pause();
t = 9000;
assert.equal(clock.elapsedMs(), 3000, 'paused time does not accrue');

clock.resume();
t = 10000;
assert.equal(clock.elapsedMs(), 4000, 'resumed; 1s more counted, 5s pause excluded');

clock.reset();
assert.equal(clock.elapsedMs(), 0, 'reset clears the clock');

console.log('PASS recording clock: real elapsed time, pause spans excluded');
