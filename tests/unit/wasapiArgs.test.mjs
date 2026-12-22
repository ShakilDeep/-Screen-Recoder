/**
 * Unit test for the native WASAPI helper argument builders (plan 3.2). Verifies
 * the list/capture arg arrays are shell-safe and reject bad device ids, seconds
 * and paths, so the helper process is never invoked unsafely. Pure.
 * Run: node tests/unit/wasapiArgs.test.mjs
 */
import assert from 'node:assert/strict';
import { buildListArgs, buildCaptureArgs } from '../../src/main/services/audio/wasapiArgs.js';

assert.deepEqual(buildListArgs(), ['--list'], 'list args');

const cap = buildCaptureArgs('{0.0.0}.{abc}', 4, 'C:/tmp/cap.wav');
assert.ok(Array.isArray(cap), 'capture args are an array (no shell string)');
assert.deepEqual(cap, ['{0.0.0}.{abc}', '4', 'C:/tmp/cap.wav'], 'capture arg order');

assert.throws(() => buildCaptureArgs('', 4, 'o.wav'), /deviceId/, 'empty device id rejected');
assert.throws(() => buildCaptureArgs('id\0x', 4, 'o.wav'), /null byte/, 'null-byte device id rejected');
assert.throws(() => buildCaptureArgs('id', 0, 'o.wav'), /seconds/, 'zero seconds rejected');
assert.throws(() => buildCaptureArgs('id', 999999, 'o.wav'), /seconds/, 'excessive seconds rejected');
assert.throws(() => buildCaptureArgs('id', 4, ''), /non-empty/, 'empty out path rejected');

console.log('PASS wasapi args: array form, safe, bad inputs rejected');
