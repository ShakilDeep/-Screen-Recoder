/**
 * Unit test for the pure FFmpeg argument builders (plan 2.1). Verifies finalize
 * and thumbnail arg arrays are shell-safe argument lists, honor the container,
 * and reject unsafe paths. Run: node tests/unit/ffmpegArgs.test.mjs
 */
import assert from 'node:assert/strict';
import {
  buildFinalizeArgs,
  buildAudioFinalizeArgs,
  buildThumbnailArgs,
  buildProbeArgs,
  assertSafePath,
} from '../../src/main/services/ffmpeg/args.js';

const mp4 = buildFinalizeArgs('/tmp/a.webm', '/out/a.mp4', { format: 'mp4', frameRate: 30 });
assert.ok(Array.isArray(mp4), 'args are an array (no shell string)');
assert.ok(mp4.includes('libx264'), 'mp4 transcodes with libx264');
assert.ok(mp4.includes('+faststart'), 'mp4 gets faststart');
assert.ok(mp4.some((a, i) => a === '-r' && mp4[i + 1] === '30'), 'video normalized to CFR, both streams start-aligned');
assert.ok(mp4.some((a, i) => a === '-fps_mode' && mp4[i + 1] === 'cfr'), 'explicit CFR mode');
assert.ok(mp4.includes('aac') && mp4.includes('2'), 'mp4 audio is aac stereo by default');
assert.ok(mp4.some((a) => a === 'aresample=48000:async=1000:first_pts=0'),
  'mp4 audio resampled to 48k with async drift compensation');
assert.equal(mp4[mp4.length - 1], '/out/a.mp4', 'output path is last arg');

const custom = buildFinalizeArgs('/tmp/a.webm', '/out/a.mp4', {
  format: 'mp4', frameRate: 30, audio: { sampleRate: 44100, channels: 1, bitrate: 128000 },
});
assert.ok(custom.some((a) => a === 'aresample=44100:async=1000:first_pts=0'),
  'sample rate + async compensation thread into the audio filter');
assert.ok(custom.includes('1') && custom.includes('128k'), 'channels and bitrate thread through');

const aud = buildAudioFinalizeArgs('/tmp/a.webm', '/out/a.m4a', { audioFormat: 'm4a', audio: { bitrate: 192000 } });
assert.ok(aud.includes('-vn'), 'audio-only drops video');
assert.ok(aud.includes('aac') && aud.includes('192k'), 'm4a audio-only uses aac at chosen bitrate');
assert.ok(aud.includes('+faststart'), 'm4a audio-only is faststart');
assert.equal(aud[aud.length - 1], '/out/a.m4a', 'audio output path is last');

const audWebm = buildAudioFinalizeArgs('/tmp/a.webm', '/out/a.webm', { audioFormat: 'webm' });
assert.ok(audWebm.includes('libopus') && audWebm.includes('-vn'), 'webm audio-only uses libopus, no video');

const mkv = buildFinalizeArgs('/tmp/a.webm', '/out/a.mkv', { format: 'mkv', frameRate: 60 });
assert.ok(mkv.includes('libx264') && !mkv.includes('+faststart'), 'mkv transcodes without faststart');
assert.ok(mkv.some((a, i) => a === '-r' && mkv[i + 1] === '60'), 'frame rate is applied');

const webm = buildFinalizeArgs('/tmp/a.webm', '/out/a.webm', { format: 'webm' });
assert.ok(webm.includes('copy'), 'webm is remuxed by stream copy');

const thumb = buildThumbnailArgs('/out/a.mp4', '/out/a.jpg', { atSeconds: 1 });
assert.ok(thumb.includes('-frames:v') && thumb.includes('1'), 'thumbnail grabs one frame');

const probe = buildProbeArgs('/out/a.mp4');
assert.ok(probe.includes('-show_streams') && probe.includes('json'), 'probe requests json streams');

assert.throws(() => assertSafePath('bad\0path'), /null byte/, 'null-byte path rejected');
assert.throws(() => assertSafePath(''), /non-empty/, 'empty path rejected');

console.log('PASS ffmpeg args: array form, container-aware, paths validated');
