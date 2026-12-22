/**
 * Media-validation harness (plan 2.10, spec §11.4). Against a REAL recording
 * file it runs FFprobe (streams/duration/resolution/fps) and a full decode pass
 * (ffmpeg -f null), then asserts the result. Requires the bundled binaries +
 * real output, so it runs on a Windows host. Pure parsing is reused from src.
 *
 * Usage: node tests/media/validateRecording.mjs <file> [--w 1920] [--h 1080] [--fps 30]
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

if (!file) fail('Usage: node tests/media/validateRecording.mjs <file> [--w W --h H --fps N]');
if (!existsSync(file)) fail(`File does not exist: ${file}`);
if (statSync(file).size === 0) fail(`File is empty: ${file}`);

run(FFPROBE, ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file])
  .then((out) => check(JSON.parse(out)))
  .catch((e) => fail(e.message));

async function check(raw) {
  const meta = parseProbe(raw);
  const result = verifyRecording(meta);
  if (!result.valid) fail(`Verification failed: ${result.errors.join(', ')}`);
  if (expect.w && meta.width !== expect.w) fail(`Width ${meta.width} != expected ${expect.w}`);
  if (expect.h && meta.height !== expect.h) fail(`Height ${meta.height} != expected ${expect.h}`);
  if (expect.fps && Math.abs(meta.frameRate - expect.fps) > 1) fail(`FPS ${meta.frameRate} != ~${expect.fps}`);

  await run(FFMPEG, ['-v', 'error', '-i', file, '-f', 'null', '-']).catch((e) =>
    fail(`Decode-to-completion failed: ${e.message}`),
  );
  console.log(`PASS media: ${meta.width}x${meta.height} @ ${meta.frameRate}fps, ${meta.durationMs}ms, ` +
    `${meta.videoCodec}/${meta.audioCodec ?? 'no-audio'}, decoded fully`);
}

function run(bin, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { windowsHide: true });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(err.slice(-500)))));
  });
}

function parseFlags(args) {
  const map = {};
  for (let i = 0; i < args.length; i += 2) {
    map[args[i].replace(/^--/, '')] = Number(args[i + 1]);
  }
  return { w: map.w, h: map.h, fps: map.fps };
}

function fail(message) {
  console.error(`FAIL media: ${message}`);
  process.exit(1);
}
