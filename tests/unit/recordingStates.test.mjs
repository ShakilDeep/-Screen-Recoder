/**
 * Unit test for the recording state machine (plan 2.3). Verifies the explicit
 * states exist and that valid transitions are accepted while invalid commands
 * are rejected. Pure (no electron/native). Run: node tests/unit/recordingStates.test.mjs
 */
import assert from 'node:assert/strict';
import { STATES, canTransition, allowedFrom, isTerminal } from '../../src/shared/constants/recordingStates.js';

assert.equal(Object.keys(STATES).length, 10, 'all ten spec §6.1 states are defined');

assert.ok(canTransition(STATES.IDLE, STATES.PREPARING), 'idle -> preparing allowed');
assert.ok(canTransition(STATES.PREPARING, STATES.RECORDING), 'preparing -> recording allowed');
assert.ok(canTransition(STATES.RECORDING, STATES.PAUSED), 'recording -> paused allowed');
assert.ok(canTransition(STATES.PAUSED, STATES.RECORDING), 'paused -> recording allowed');
assert.ok(canTransition(STATES.RECORDING, STATES.STOPPING), 'recording -> stopping allowed');
assert.ok(canTransition(STATES.STOPPING, STATES.FINALIZING), 'stopping -> finalizing allowed');
assert.ok(canTransition(STATES.FINALIZING, STATES.COMPLETED), 'finalizing -> completed allowed');
assert.ok(canTransition(STATES.COMPLETED, STATES.IDLE), 'completed -> idle allowed');
assert.ok(canTransition(STATES.FINALIZING, STATES.RECOVERABLE), 'finalizing -> recoverable allowed');

assert.ok(!canTransition(STATES.IDLE, STATES.RECORDING), 'cannot skip preparing');
assert.ok(!canTransition(STATES.COMPLETED, STATES.RECORDING), 'cannot record from completed');
assert.ok(!canTransition(STATES.PAUSED, STATES.PAUSED), 'no self-loop into paused');
assert.ok(!canTransition(STATES.IDLE, STATES.STOPPING), 'cannot stop when idle');

assert.deepEqual(allowedFrom(STATES.STOPPING), ['finalizing', 'failed'], 'stopping targets are exact');
assert.ok(isTerminal(STATES.COMPLETED) && isTerminal(STATES.FAILED), 'completed/failed are terminal');
assert.ok(!isTerminal(STATES.RECORDING), 'recording is not terminal');

console.log('PASS recording state machine: states complete, valid transitions pass, invalid rejected');
