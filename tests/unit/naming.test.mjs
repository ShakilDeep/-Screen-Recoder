/**
 * Unit test for session identity and safe file naming (plan 2.4). Verifies
 * unique ids, sanitized names free of unsafe path characters, and correct temp
 * and final file names. Pure. Run: node tests/unit/naming.test.mjs
 */
import assert from 'node:assert/strict';
import {
  generateSessionId,
  sanitizeFileName,
  buildBaseName,
  tempFileName,
  finalFileName,
} from '../../src/main/services/recording/naming.js';

const a = generateSessionId(1000, () => 0.1);
const b = generateSessionId(1001, () => 0.9);
assert.notEqual(a, b, 'session ids differ');
assert.match(a, /^rec_/, 'session id is prefixed');

assert.equal(sanitizeFileName('a/b:c*?"<>|.mp4'), 'a_b_c_.mp4', 'unsafe chars collapse to _');
assert.ok(!sanitizeFileName('x\0y').includes('\0'), 'null byte removed');

const base = buildBaseName('region', new Date(2026, 11, 17, 14, 30, 5));
assert.equal(base, 'Shakil_Region_2026-12-17_14-30-05', 'base name is timestamped and labeled');

assert.equal(tempFileName('rec_1'), 'rec_1.webm', 'temp is webm');
assert.equal(finalFileName(base, 'mp4'), `${base}.mp4`, 'final uses chosen extension');

console.log('PASS naming: unique ids, sanitized names, correct temp/final names');
