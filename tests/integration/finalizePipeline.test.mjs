/**
 * Integration test for the recording media pipeline against REAL FFmpeg/FFprobe
 * (plan 2.5). Simulates captured encoded output, streams it through the real
 * ChunkSink, finalizes with the real finalize arg builder + FFmpeg, verifies the
 * result with real FFprobe (parse + verify), and runs a full decode pass.
 *
 * The OS screen-grab boundary is the only part not exercised here; everything
 * downstream (chunk sink → finalize → probe/verify → decode) uses real media.
 *
 * Env: FFMPEG, FFPROBE (absolute paths). Run with node.exe on a Windows host.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, statSync, createReadStream } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ChunkSink } from '../../src/main/services/recording/chunkSink.js';
import { buildFinalizeArgs } from '../../src/main/services/ffmpeg/args.js';
import { parseProbe, verifyRecording } from '../../src/main/services/ffmpeg/probeParse.js';

const FFMPEG = process.env.FFMPEG;
const FFPROBE = process.env.FFPROBE;
assert.ok(FFMPEG && FFPROBE, 'set FFMPEG and FFPROBE to the binary paths');

const dir = mkdtempSync(join(tmpdir(), 'shakil-pipe-'));
const captured = join(dir, 'captured.webm');
const sunk = join(dir, 'sunk.webm');

function run(bin, args) {
  return new Promise((resolve, reject) => {
    const c = spawn(bin, args, { windowsHide: true });
    let err = '';
    c.stderr.on('data', (d) => (err += d));
    c.on('error', reject);
    c.on('close', (code) => (code === 0 ? resolve() : reject(new Error(err.slice(-600)))));
  });
}

function streamThroughSink(src, destPath) {
  const sink = new ChunkSink(destPath);
  return new Promise((resolve, reject) => {
    const rs = createReadStream(src, { highWaterMark: 64 * 1024 });
    rs.on('data', (chunk) => sink.write(new Uint8Array(chunk)).catch(reject));
    rs.on('error', reject);
    rs.on('end', () => sink.close().then(resolve, reject));
  });
}

async function main() {
  await run(FFMPEG, ['-y', '-f', 'lavfi', '-i', 'testsrc=size=1280x720:rate=30:duration=3',
    '-c:v', 'libvpx-vp9', '-b:v', '1M', captured]);
  assert.ok(statSync(captured).size > 0, 'simulated capture produced bytes');

  const total = await streamThroughSink(captured, sunk);
  assert.equal(total, statSync(sunk).size, 'ChunkSink wrote every byte with backpressure');
  assert.equal(total, statSync(captured).size, 'sunk file matches captured size');

  for (const format of ['mp4', 'webm']) {
    const out = join(dir, `final.${format}`);
    await run(FFMPEG, buildFinalizeArgs(sunk, out, { format, frameRate: 30 }));
    const raw = await probe(out);
    const meta = parseProbe(raw);
    const check = verifyRecording(meta);
    assert.ok(check.valid, `${format}: ${check.errors.join(',')}`);
    assert.equal(meta.width, 1280, `${format} width`);
    assert.equal(meta.height, 720, `${format} height`);
    assert.ok(Math.abs(meta.frameRate - 30) <= 1, `${format} fps ~30`);
    assert.ok(meta.durationMs >= 2800 && meta.durationMs <= 3300, `${format} duration ~3s`);
    await run(FFMPEG, ['-v', 'error', '-i', out, '-f', 'null', '-']);
    console.log(`  ${format}: ${meta.width}x${meta.height}@${meta.frameRate} ${meta.durationMs}ms ` +
      `${meta.videoCodec} verified + decoded fully`);
  }
  console.log('PASS media pipeline: ChunkSink + finalize + FFprobe verify + decode on real media');
}

function probe(file) {
  return new Promise((resolve, reject) => {
    const c = spawn(FFPROBE, ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file],
      { windowsHide: true });
    let out = '';
    c.stdout.on('data', (d) => (out += d));
    c.on('error', reject);
    c.on('close', (code) => (code === 0 ? resolve(JSON.parse(out)) : reject(new Error('probe failed'))));
  });
}

main().catch((e) => {
  console.error('FAIL media pipeline:', e.message);
  process.exit(1);
});
