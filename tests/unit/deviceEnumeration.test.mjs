/**
 * Unit test joining each injected enumerate script to its mapper, against a
 * fake navigator, so a field dropped by the script cannot empty a device list.
 * Run with node.
 */
import assert from 'node:assert/strict';
import { ENUMERATE_CAMERA_DEVICES } from '../../src/main/services/camera/enumerateScript.js';
import { ENUMERATE_AUDIO_DEVICES } from '../../src/main/services/audio/enumerateScript.js';
import { mapCameraDevices } from '../../src/main/services/camera/mapDevices.js';
import { splitAudioDevices } from '../../src/main/services/audio/mapDevices.js';

const devices = ['videoinput', 'audioinput', 'audiooutput'].map((kind) => ({
  kind, deviceId: `id-${kind}`, label: kind, groupId: 'g',
}));
const navigator = {
  mediaDevices: {
    getUserMedia: async () => ({ getTracks: () => [] }),
    enumerateDevices: async () => devices,
  },
};
const run = (script) => new Function('navigator', `return ${script}`)(navigator);

assert.equal(mapCameraDevices(await run(ENUMERATE_CAMERA_DEVICES)).length, 1, 'camera survives the round trip');
const audio = splitAudioDevices(await run(ENUMERATE_AUDIO_DEVICES));
assert.equal(audio.inputs.length, 1, 'microphone survives the round trip');
assert.equal(audio.outputs.length, 1, 'speaker survives the round trip');

console.log('PASS device enumeration: scripts and mappers agree');
