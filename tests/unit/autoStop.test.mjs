/**
 * Unit test for the automatic-stop helpers. Verifies the seconds-to-delay
 * conversion (0/invalid disables) and the elapsed-vs-limit predicate. Run with
 * node.
 */
import assert from 'node:assert/strict';
import { autoStopDelayMs, shouldAutoStop } from '../../src/renderer/src/features/recording/autoStop.js';

assert.equal(autoStopDelayMs(0), 0, 'zero disables auto-stop');
assert.equal(autoStopDelayMs('0'), 0, 'string zero disables');
assert.equal(autoStopDelayMs(''), 0, 'empty disables');
assert.equal(autoStopDelayMs(600), 600000, '600s is 600000ms');
assert.equal(autoStopDelayMs('300'), 300000, 'numeric string converts');

assert.equal(shouldAutoStop(5000, 0), false, 'disabled limit never stops');
assert.equal(shouldAutoStop(4999, 5000), false, 'below the limit keeps recording');
assert.equal(shouldAutoStop(5000, 5000), true, 'reaching the limit stops');

console.log('PASS auto-stop: delay conversion and limit predicate');
