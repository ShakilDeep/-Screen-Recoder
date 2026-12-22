/**
 * Unit test for the Tools UI pure helpers: timecode parse/format, output-name
 * suggestion from a source path, and select-option mapping from a processing
 * constant map. Run with node.
 */
import assert from 'node:assert/strict';
import {
  parseTimecode, formatTimecode, baseNameOf, suggestOutputName, toOptions,
} from '../../src/renderer/src/features/tools/toolsUtil.js';
import { QUALITIES, VIDEO_FORMATS } from '../../src/shared/constants/processing.js';

assert.equal(parseTimecode('90'), 90, 'bare seconds parse');
assert.equal(parseTimecode('1:30'), 90, 'MM:SS parses');
assert.equal(parseTimecode('1:00:00'), 3600, 'HH:MM:SS parses');
assert.equal(parseTimecode(''), 0, 'empty is zero');
assert.equal(parseTimecode('abc'), 0, 'garbage is zero');

assert.equal(formatTimecode(90), '1:30', 'formats under an hour as M:SS');
assert.equal(formatTimecode(3661), '1:01:01', 'formats over an hour as H:MM:SS');

assert.equal(baseNameOf('C:/Users/x/Videos/Clip.mp4'), 'Clip', 'windows path base name');
assert.equal(baseNameOf('/home/x/a.b.mkv'), 'a.b', 'strips only the last extension');
assert.equal(suggestOutputName('C:/x/Clip.mp4', 'trimmed', 'mp4'), 'Clip_trimmed.mp4', 'suggests a suffixed name');

const q = toOptions(QUALITIES);
assert.ok(q.some(([v, l]) => v === 'high' && l === 'High'), 'quality labels come through');
const f = toOptions(VIDEO_FORMATS);
assert.ok(f.some(([v, l]) => v === 'mp4' && l === 'MP4'), 'format labels fall back to uppercase key');

console.log('PASS tools util: timecode, naming, option mapping');
