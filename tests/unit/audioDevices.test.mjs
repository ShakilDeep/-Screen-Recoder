/**
 * Unit test for audio device normalization (plan 3.1). Verifies real
 * MediaDeviceInfo entries split into output/input lists, non-audio kinds are
 * dropped, labels fall back safely, and the synthetic default is flagged. Pure.
 * Run: node tests/unit/audioDevices.test.mjs
 */
import assert from 'node:assert/strict';
import { splitAudioDevices } from '../../src/main/services/audio/mapDevices.js';

const raw = [
  { deviceId: 'default', label: '', kind: 'audiooutput', groupId: 'g0' },
  { deviceId: 'spk1', label: 'Speakers (Realtek)', kind: 'audiooutput', groupId: 'g1' },
  { deviceId: 'mic1', label: '', kind: 'audioinput', groupId: 'g2' },
  { deviceId: 'cam1', label: 'Webcam', kind: 'videoinput', groupId: 'g3' },
];

const { outputs, inputs } = splitAudioDevices(raw);

assert.equal(outputs.length, 2, 'two outputs kept');
assert.equal(inputs.length, 1, 'one input kept');
assert.ok(!outputs.concat(inputs).some((d) => d.kind === 'videoinput'), 'video dropped');

assert.equal(outputs[0].isDefault, true, 'default endpoint flagged');
assert.equal(outputs[0].label, 'System default', 'default fallback label');
assert.equal(outputs[1].label, 'Speakers (Realtek)', 'real label preserved');
assert.equal(inputs[0].isDefault, false, 'non-default not flagged');
assert.ok(inputs[0].label.startsWith('Microphone'), 'input fallback label');

assert.deepEqual(splitAudioDevices(null), { outputs: [], inputs: [] }, 'non-array safe');
assert.deepEqual(splitAudioDevices(undefined), { outputs: [], inputs: [] }, 'undefined safe');

console.log('PASS audio devices: split, filter, default flag and label fallbacks correct');
