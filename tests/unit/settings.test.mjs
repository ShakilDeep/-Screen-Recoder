/**
 * Unit test for the settings defaults/merge logic. Verifies defaults apply,
 * stored values override them, and an unset save path falls back to the given
 * directory. Pure (no electron/native). Run: node tests/unit/settings.test.mjs
 */
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  SETTING_KEYS,
  mergeSettings,
} from '../../src/shared/constants/defaultSettings.js';

const defaults = mergeSettings({}, '/home/user/Videos');
assert.equal(defaults.theme, 'light', 'default theme is light');
assert.equal(defaults.outputFormat, 'mp4', 'default format is mp4');
assert.equal(defaults.savePath, '/home/user/Videos', 'empty save path falls back to videos dir');

const overridden = mergeSettings({ theme: 'dark', savePath: 'D:/Captures' }, '/home/user/Videos');
assert.equal(overridden.theme, 'dark', 'stored theme overrides default');
assert.equal(overridden.savePath, 'D:/Captures', 'stored save path is kept');
assert.equal(overridden.frameRate, DEFAULT_SETTINGS.frameRate, 'unset keys keep defaults');

assert.ok(Object.values(SETTING_KEYS).includes('savePath'), 'savePath is a known key');

console.log('PASS settings: defaults apply, stored values override, save-path fallback works');
