/**
 * Unit test for the webcam picture-in-picture overlay geometry (plan 4.3).
 * Verifies the size fraction clamps to its band, the overlay width derives from
 * the canvas, and each named corner maps to the right inset-aware coordinate.
 * Run: node tests/unit/overlayLayout.test.mjs
 */
import assert from 'node:assert/strict';
import { clampSizePct, overlayWidth, overlayRect, OVERLAY_INSET } from '../../src/renderer/src/features/recording/overlayLayout.js';

assert.equal(clampSizePct(0.25), 0.25, 'in-band value kept');
assert.equal(clampSizePct(0.01), 0.1, 'below band clamps up');
assert.equal(clampSizePct(0.99), 0.6, 'above band clamps down');
assert.equal(clampSizePct(NaN), 0.25, 'NaN falls back to default');

assert.equal(overlayWidth(1920, 0.25), 480, 'width is fraction of canvas');
assert.equal(overlayWidth(1280, 0.02), Math.round(1280 * 0.1), 'width uses clamped fraction');

const [tlx, tly] = overlayRect('top-left', 200, 150, 1920, 1080);
assert.deepEqual([tlx, tly], [OVERLAY_INSET, OVERLAY_INSET], 'top-left at inset');

const [brx, bry] = overlayRect('bottom-right', 200, 150, 1920, 1080);
assert.deepEqual([brx, bry], [1920 - 200 - OVERLAY_INSET, 1080 - 150 - OVERLAY_INSET], 'bottom-right inset-aware');

const [dfx, dfy] = overlayRect('unknown-corner', 200, 150, 1920, 1080);
assert.deepEqual([dfx, dfy], [brx, bry], 'unknown position defaults to bottom-right');

console.log('PASS overlay layout: clamp, width, corner mapping and default');
