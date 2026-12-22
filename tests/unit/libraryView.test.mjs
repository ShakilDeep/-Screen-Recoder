/**
 * Unit test for the media-library view logic (plan 5.2): category filter, name
 * search, sorting by date/name/size/duration, and per-kind counts. Pure, no
 * browser. Run: node tests/unit/libraryView.test.mjs
 */
import assert from 'node:assert/strict';
import { viewItems, filterItems, searchItems, sortItems, countByKind } from '../../src/renderer/src/features/library/libraryView.js';

const items = [
  { kind: 'video', fileName: 'Alpha.mp4', createdAt: 300, fileSizeBytes: 50, durationMs: 1000 },
  { kind: 'audio', fileName: 'Beta.m4a', createdAt: 100, fileSizeBytes: 90, durationMs: 4000 },
  { kind: 'screenshot', fileName: 'Gamma.png', createdAt: 200, fileSizeBytes: 10, durationMs: null },
];

assert.equal(filterItems(items, 'video').length, 1, 'filter video');
assert.equal(filterItems(items, 'all').length, 3, 'filter all');
assert.equal(searchItems(items, 'bet').length, 1, 'search case-insensitive substring');
assert.equal(searchItems(items, '  ').length, 3, 'blank query keeps all');

assert.deepEqual(sortItems(items, 'date').map((i) => i.createdAt), [300, 200, 100], 'date desc');
assert.deepEqual(sortItems(items, 'name').map((i) => i.fileName), ['Alpha.mp4', 'Beta.m4a', 'Gamma.png'], 'name asc');
assert.deepEqual(sortItems(items, 'size').map((i) => i.fileSizeBytes), [90, 50, 10], 'size desc');
assert.deepEqual(sortItems(items, 'duration').map((i) => i.durationMs ?? 0), [4000, 1000, 0], 'duration desc, null last');

const v = viewItems(items, { filter: 'all', query: 'a', sort: 'name' });
assert.deepEqual(v.map((i) => i.fileName), ['Alpha.mp4', 'Beta.m4a', 'Gamma.png'], 'combined filter+search+sort');

const counts = countByKind(items);
assert.deepEqual(counts, { all: 3, video: 1, audio: 1, screenshot: 1 }, 'counts by kind');

console.log('PASS libraryView: filter, search, sort, combined view and counts');
