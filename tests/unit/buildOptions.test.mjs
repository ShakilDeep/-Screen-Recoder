/**
 * Unit test for the recording options builder (plan 2.5). Verifies settings map
 * into a contract-shaped options payload and optional fields are omitted when
 * absent so schema validation stays strict. Run: node tests/unit/buildOptions.test.mjs
 */
import assert from 'node:assert/strict';
import { buildRecordingOptions } from '../../src/renderer/src/features/recording/buildOptions.js';
import { optionsSchema } from '../../src/shared/schemas/recordingShapes.js';

const settings = { outputFormat: 'mkv', frameRate: '60', savePath: 'D:/Rec', countdownSeconds: '3' };

const full = buildRecordingOptions({ mode: 'fullscreen', sourceId: 'screen:0', displayId: '11', settings });
assert.equal(full.format, 'mkv');
assert.equal(full.frameRate, 60);
assert.equal(full.savePath, 'D:/Rec');
assert.equal(full.countdownSeconds, 3);
assert.equal(full.region, undefined, 'region omitted when absent');
assert.ok(optionsSchema.safeParse(full).success, 'built options satisfy the IPC contract');

const region = buildRecordingOptions({
  mode: 'region', sourceId: 'screen:0', region: { x: 0, y: 0, width: 640, height: 480 }, settings,
});
assert.ok(optionsSchema.safeParse(region).success, 'region options are valid');

const defaults = buildRecordingOptions({ mode: 'display', sourceId: 'screen:1', settings: {} });
assert.equal(defaults.format, 'mp4', 'format falls back to mp4');
assert.equal(defaults.frameRate, 30, 'frame rate falls back to 30');
assert.equal(defaults.audio.system, false, 'system audio off by default');
assert.equal(defaults.audio.mic, false, 'mic off by default');

const withAudio = buildRecordingOptions({
  mode: 'fullscreen', sourceId: 'screen:0', settings, audio: { system: true, systemDeviceId: 'default' },
});
assert.equal(withAudio.audio.system, true, 'system audio enabled maps through');
assert.equal(withAudio.audio.systemDeviceId, 'default', 'output device id maps through');
assert.ok(optionsSchema.safeParse(withAudio).success, 'audio options satisfy the contract');

assert.equal(defaults.audioOnly, false, 'audioOnly off by default');
assert.equal(defaults.audio.sampleRate, 48000, 'sample rate defaults to 48k');
assert.equal(defaults.audio.channels, 2, 'channels default to stereo');
assert.equal(defaults.audio.bitrate, 160000, 'bitrate defaults to 160k');

const quality = buildRecordingOptions({
  mode: 'fullscreen', sourceId: 'screen:0', settings,
  audio: { mic: true, sampleRate: 44100, channels: 1, bitrate: 128000 },
});
assert.equal(quality.audio.sampleRate, 44100, 'sample rate maps through');
assert.equal(quality.audio.channels, 1, 'mono maps through');
assert.equal(quality.audio.bitrate, 128000, 'bitrate maps through');

const audioOnly = buildRecordingOptions({
  mode: 'fullscreen', sourceId: '', settings, audio: { mic: true }, audioOnly: true, audioFormat: 'webm',
});
assert.equal(audioOnly.audioOnly, true, 'audioOnly flag set');
assert.equal(audioOnly.audioFormat, 'webm', 'audio container maps through');
assert.equal(audioOnly.sourceId, '', 'audio-only allows empty sourceId');
assert.ok(optionsSchema.safeParse(audioOnly).success, 'audio-only options satisfy the contract');

const badAudioOnly = optionsSchema.safeParse({ ...audioOnly, audio: { system: false, mic: false } });
assert.equal(badAudioOnly.success, false, 'audio-only with no audio source is rejected');

const badScreen = optionsSchema.safeParse({ ...full, sourceId: '' });
assert.equal(badScreen.success, false, 'screen capture with empty sourceId is rejected');

const m6Settings = {
  outputFormat: 'mp4', frameRate: '30', savePath: 'D:/Rec', countdownSeconds: '5', showCountdown: 'true',
  resolution: '720', videoQuality: 'high', videoEncoder: 'h264_nvenc', hardwareAcceleration: 'false',
  captureCursor: 'false', autoStopSeconds: '600',
};
const m6 = buildRecordingOptions({ mode: 'fullscreen', sourceId: 'screen:0', settings: m6Settings });
assert.equal(m6.resolution, '720', 'resolution setting takes effect');
assert.equal(m6.videoQuality, 'high', 'quality setting takes effect');
assert.equal(m6.videoEncoder, 'h264_nvenc', 'encoder setting takes effect');
assert.equal(m6.hardwareAccel, false, 'hardware-acceleration off maps through');
assert.equal(m6.captureCursor, false, 'capture-cursor off maps through');
assert.equal(m6.autoStopSeconds, 600, 'auto-stop seconds take effect');
assert.equal(m6.countdownSeconds, 5, 'countdown reflects the setting');
assert.ok(optionsSchema.safeParse(m6).success, 'M6 options satisfy the contract');

const noCountdown = buildRecordingOptions({
  mode: 'fullscreen', sourceId: 'screen:0', settings: { ...m6Settings, showCountdown: 'false' },
});
assert.equal(noCountdown.countdownSeconds, 0, 'show-countdown off forces a zero countdown');

console.log('PASS build options: contract-valid payloads with correct fallbacks + M6 settings');
