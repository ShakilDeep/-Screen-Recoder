/**
 * Audio media-validation harness (plan 3.7, spec §11.4). Against a REAL recording
 * it runs FFprobe (stream presence, codec, sample rate, channels, audio-stream
 * count), measures loudness with volumedetect to assert audible vs. silent, and
 * decodes fully (ffmpeg -f null). Requires the bundled binaries + real output.
 *
 * Usage: node tests/media/validateAudio.mjs <file> [--video yes|no] [--codec aac]
 *   [--rate 48000] [--channels 2] [--streams 1] [--audible yes|no] [--minvol -45]
 *   FFMPEG / FFPROBE env vars override the default resources/ffmpeg paths.
 */
import { spawn } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseProbe, verifyRecording } from '../../src/main/services/ffmpeg/probeParse.js';

const EXE = process.platform === 'win32' ? '.exe' : '';
const root = process.cwd();
const FFPROBE = process.env.FFPROBE || join(root, 'resources', 'ffmpeg', `ffprobe${EXE}`);
const FFMPEG = process.env.FFMPEG || join(root, 'resources', 'ffmpeg', `ffmpeg${EXE}`);

const [file, ...rest] = process.argv.slice(2);
const expect = parseFlags(rest);

if (!file) fail('Usage: node tests/media/validateAudio.mjs <file> [--video yes|no --codec aac --rate N --channels N --streams N --audible yes|no --minvol dB]');
if (!existsSync(file) || statSync(file).size === 0) fail(`File missing or empty: ${file}`);

run(FFPROBE, ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file])
  .then((r) => check(JSON.parse(r.out)))
  .catch((e) => fail(e.message));

async function check(raw) {
  const meta = parseProbe(raw);
  const wantVideo = expect.video !== 'no';
  const v = verifyRecording(meta, { requireAudio: true, requireVideo: wantVideo });
  if (!v.valid) fail(`Verification failed: ${v.errors.join(', ')}`);

  const audioStreams = raw.streams.filter((s) => s.codec_type === 'audio');
  const first = audioStreams[0];
  if (expect.video === 'no' && meta.hasVideo) fail('expected no video stream but one is present');
  if (expect.codec && meta.audioCodec !== expect.codec) fail(`codec ${meta.audioCodec} != ${expect.codec}`);
  if (expect.rate && Number(first.sample_rate) !== expect.rate) fail(`rate ${first.sample_rate} != ${expect.rate}`);
  if (expect.channels && Number(first.channels) !== expect.channels) fail(`channels ${first.channels} != ${expect.channels}`);
  if (expect.streams && audioStreams.length !== expect.streams) fail(`audio streams ${audioStreams.length} != ${expect.streams}`);

  const mean = await meanVolumeDb(file);
  if (expect.audible === 'yes' && !(mean > (expect.minvol ?? -45))) fail(`not audible: mean ${mean} dB <= ${expect.minvol ?? -45} dB`);
  if (expect.audible === 'no' && mean > -80) fail(`expected silence but mean ${mean} dB`);

  await run(FFMPEG, ['-v', 'error', '-i', file, '-f', 'null', '-']).catch((e) => fail(`decode failed: ${e.message}`));
  console.log(`PASS audio: ${meta.audioCodec} ${first.sample_rate}Hz ${first.channels}ch, ` +
    `${audioStreams.length} audio stream(s), video=${meta.hasVideo}, mean ${mean} dB, decoded fully`);
}

async function meanVolumeDb(path) {
  const { err } = await run(FFMPEG, ['-hide_banner', '-i', path, '-map', '0:a:0', '-af', 'volumedetect', '-f', 'null', '-']);
  const match = err.match(/mean_volume:\s*(-?\d+(?:\.\d+)?) dB/);
  return match ? Number(match[1]) : -Infinity;
}

function run(bin, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { windowsHide: true });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve({ out, err }) : reject(new Error(err.slice(-500)))));
  });
}

function parseFlags(args) {
  const map = {};
  for (let i = 0; i < args.length; i += 2) map[args[i].replace(/^--/, '')] = args[i + 1];
  return {
    video: map.video, codec: map.codec, audible: map.audible,
    rate: map.rate ? Number(map.rate) : 0, channels: map.channels ? Number(map.channels) : 0,
    streams: map.streams ? Number(map.streams) : 0, minvol: map.minvol ? Number(map.minvol) : undefined,
  };
}

function fail(message) {
  console.error(`FAIL audio: ${message}`);
  process.exit(1);
}
