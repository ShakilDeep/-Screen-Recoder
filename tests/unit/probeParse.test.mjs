/**
 * Unit test for the pure FFprobe parser/verifier (plan 2.5/2.8). Verifies stream
 * normalization, frame-rate/duration parsing, and that verification rejects a
 * missing stream or implausible output. Run: node tests/unit/probeParse.test.mjs
 */
import assert from 'node:assert/strict';
import { parseProbe, parseFrameRate, verifyRecording } from '../../src/main/services/ffmpeg/probeParse.js';

const probe = {
  streams: [
    { codec_type: 'video', codec_name: 'h264', width: 1920, height: 1080, avg_frame_rate: '30/1' },
    { codec_type: 'audio', codec_name: 'aac' },
  ],
  format: { duration: '12.5', size: '2048000' },
};

const meta = parseProbe(probe);
assert.equal(meta.width, 1920);
assert.equal(meta.height, 1080);
assert.equal(meta.frameRate, 30);
assert.equal(meta.videoCodec, 'h264');
assert.equal(meta.audioCodec, 'aac');
assert.equal(meta.durationMs, 12500, 'duration parses to ms');
assert.equal(meta.fileSizeBytes, 2048000);

assert.equal(parseFrameRate('60000/1001'), 59.94, 'fractional fps parses');
assert.equal(parseFrameRate('0/0'), null, 'zero denominator is null');

assert.equal(verifyRecording(meta).valid, true, 'good recording verifies');
assert.equal(meta.hasAudio, true, 'audio stream detected');
assert.equal(verifyRecording(meta, { requireAudio: true }).valid, true, 'audio present passes requireAudio');
const noAudio = parseProbe({
  streams: [{ codec_type: 'video', codec_name: 'h264', width: 1920, height: 1080, avg_frame_rate: '30/1' }],
  format: { duration: '3', size: '4096' },
});
assert.equal(verifyRecording(noAudio).valid, true, 'video-only still valid when audio not required');
assert.equal(verifyRecording(noAudio, { requireAudio: true }).valid, false, 'requireAudio rejects missing audio');
assert.equal(verifyRecording(parseProbe({ streams: [], format: {} })).valid, false, 'no video fails');

const audioOnlyMeta = parseProbe({
  streams: [{ codec_type: 'audio', codec_name: 'aac' }],
  format: { duration: '3', size: '48000' },
});
assert.equal(
  verifyRecording(audioOnlyMeta, { requireAudio: true, requireVideo: false }).valid,
  true,
  'audio-only verifies when video not required',
);
assert.equal(
  verifyRecording(audioOnlyMeta, { requireAudio: true }).valid,
  false,
  'audio-only fails default verify that requires video',
);
assert.equal(
  verifyRecording({ hasVideo: true, width: 1920, height: 1080, durationMs: 50, fileSizeBytes: 10 }).valid,
  false,
  'too-short duration fails',
);

console.log('PASS probe parse: normalized metadata + verification gate works');
