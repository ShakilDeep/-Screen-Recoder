/**
 * Unit test for the Milestone 6 processing argument builders and encoder
 * mapping. Verifies convert/trim/extract/merge produce shell-safe argument
 * arrays with the right codecs, progress reporting and output ordering, and that
 * the encoder map picks hardware vs software correctly. Run with node.
 */
import assert from 'node:assert/strict';
import {
  buildConvertArgs, buildTrimArgs, buildExtractAudioArgs, buildMergeArgs,
} from '../../src/main/services/ffmpeg/operationArgs.js';
import { videoEncoderArgs, isHardwareEncoder } from '../../src/main/services/ffmpeg/encoderArgs.js';
import { buildFinalizeArgs } from '../../src/main/services/ffmpeg/args.js';

const x264 = videoEncoderArgs('libx264', 'medium');
assert.ok(x264.includes('libx264') && x264.includes('23'), 'x264 uses crf 23 at medium');
const nvenc = videoEncoderArgs('h264_nvenc', 'high');
assert.ok(nvenc.includes('h264_nvenc') && nvenc.includes('19'), 'nvenc high maps to cq 19');
assert.equal(isHardwareEncoder('h264_nvenc'), true, 'nvenc is hardware');
assert.equal(isHardwareEncoder('libx264'), false, 'x264 is software');

const convert = buildConvertArgs('/in.mkv', '/out.mp4', { format: 'mp4', resolution: '720', quality: 'medium' });
assert.ok(Array.isArray(convert), 'convert returns an array');
assert.ok(convert.some((a, i) => a === '-progress' && convert[i + 1] === 'pipe:1'), 'convert reports progress');
assert.ok(convert.includes('libx264') && convert.includes('+faststart'), 'mp4 convert is x264 faststart');
assert.ok(convert.some((a) => a === 'scale=-2:720:flags=lanczos'), '720 resolution scales to height 720');
assert.equal(convert[convert.length - 1], '/out.mp4', 'output is last');

const webm = buildConvertArgs('/in.mp4', '/out.webm', { format: 'webm' });
assert.ok(webm.includes('libvpx-vp9') && webm.includes('libopus'), 'webm uses vp9 + opus');

const trim = buildTrimArgs('/in.mp4', '/out.mp4', { startSec: 2, endSec: 7, format: 'mp4' });
assert.ok(trim.some((a, i) => a === '-ss' && trim[i + 1] === '2.000'), 'trim seeks to start');
assert.ok(trim.some((a, i) => a === '-to' && trim[i + 1] === '7.000'), 'trim stops at end');

const m4a = buildExtractAudioArgs('/in.mp4', '/out.m4a', { audioFormat: 'm4a' });
assert.ok(m4a.includes('-vn') && m4a.includes('aac'), 'm4a extract drops video, uses aac');
const mp3 = buildExtractAudioArgs('/in.mp4', '/out.mp3', { audioFormat: 'mp3' });
assert.ok(mp3.includes('libmp3lame'), 'mp3 extract uses libmp3lame');
const wav = buildExtractAudioArgs('/in.mp4', '/out.wav', { audioFormat: 'wav' });
assert.ok(wav.includes('pcm_s16le'), 'wav extract uses pcm_s16le');

const merge = buildMergeArgs('/tmp/list.txt', '/out.mp4', { format: 'mp4' });
assert.ok(merge.includes('concat') && merge.some((a, i) => a === '-safe' && merge[i + 1] === '0'), 'merge uses the concat demuxer');

const finalizeHw = buildFinalizeArgs('/t.webm', '/o.mp4', { format: 'mp4', frameRate: 30, encoder: 'h264_nvenc', quality: 'high', resolution: '1080' });
assert.ok(finalizeHw.includes('h264_nvenc'), 'finalize honors the chosen encoder');
assert.ok(finalizeHw.some((a) => a === 'scale=-2:1080:flags=lanczos'), 'finalize applies the resolution');
const finalizeWebm = buildFinalizeArgs('/t.webm', '/o.webm', { format: 'webm' });
assert.ok(finalizeWebm.includes('copy'), 'webm finalize is still a stream copy');

console.log('PASS process args: convert/trim/extract/merge + encoder selection are array-form and correct');
