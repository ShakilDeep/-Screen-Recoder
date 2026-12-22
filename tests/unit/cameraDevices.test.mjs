/**
 * Unit test for camera device normalization (plan 4.1). Verifies real
 * videoinput MediaDeviceInfo entries map to a camera list, non-video kinds are
 * dropped, labels fall back safely, and bad input is handled. Pure, no browser.
 * Run: node tests/unit/cameraDevices.test.mjs
 */
import assert from 'node:assert/strict';
import { mapCameraDevices } from '../../src/main/services/camera/mapDevices.js';

const raw = [
  { deviceId: 'cam1', label: 'HD Webcam', kind: 'videoinput', groupId: 'g1' },
  { deviceId: 'cam2', label: '', kind: 'videoinput', groupId: 'g2' },
  { deviceId: 'mic1', label: 'Mic', kind: 'audioinput', groupId: 'g3' },
  { deviceId: 'spk1', label: 'Speakers', kind: 'audiooutput', groupId: 'g4' },
];

const cameras = mapCameraDevices(raw);

assert.equal(cameras.length, 2, 'only videoinput kept');
assert.ok(!cameras.some((c) => c.deviceId === 'mic1' || c.deviceId === 'spk1'), 'non-video dropped');
assert.equal(cameras[0].label, 'HD Webcam', 'real label preserved');
assert.ok(cameras[1].label.startsWith('Camera'), 'missing label falls back');
assert.equal(cameras[0].groupId, 'g1', 'groupId carried through');

assert.deepEqual(mapCameraDevices(null), [], 'null safe');
assert.deepEqual(mapCameraDevices(undefined), [], 'undefined safe');
assert.deepEqual(mapCameraDevices('nope'), [], 'non-array safe');

console.log('PASS camera devices: filter videoinput, label fallback, safe on bad input');
