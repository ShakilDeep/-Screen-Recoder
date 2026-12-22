/**
 * Unit test for the FFmpeg progress parser. Verifies timecode-to-ms conversion,
 * extraction of the processed time and end flag from a -progress block, and the
 * percentage computation against a known total. Run with node.
 */
import assert from 'node:assert/strict';
import { hmsToMs, parseProgressChunk, computePercent } from '../../src/main/services/ffmpeg/progress.js';

assert.equal(hmsToMs('00:00:01.500000'), 1500, 'parses HH:MM:SS.us to ms');
assert.equal(hmsToMs('00:01:00'), 60000, 'parses a whole minute');
assert.equal(hmsToMs('N/A'), null, 'non-timecode returns null');

const chunk = 'frame=30\nout_time_us=2000000\nout_time=00:00:02.000000\nprogress=continue\n';
const mid = parseProgressChunk(chunk);
assert.equal(mid.timeMs, 2000, 'reads 2s of processed time');
assert.equal(mid.done, false, 'continue is not done');

const end = parseProgressChunk('out_time=00:00:10.000000\nprogress=end\n');
assert.equal(end.done, true, 'end flag detected');

assert.equal(computePercent(2000, 10000), 20, '2s of 10s is 20%');
assert.equal(computePercent(10000, 10000), 100, 'full duration is 100%');
assert.equal(computePercent(500, 0), 0, 'unknown total yields 0%');
assert.equal(computePercent(20000, 10000), 100, 'over-run clamps to 100%');

console.log('PASS progress: timecode parse, progress extraction, percentage computation');
