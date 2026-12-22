/**
 * Locations of in-progress capture files. New sessions use the configured temp
 * folder; recovery scans both it and the system default so changing the setting
 * never orphans an interrupted recording.
 */
import { join } from 'node:path';
import { app } from 'electron';
import { readSetting } from '../settingsService.js';

const FOLDER = 'shakil-screen-recoder';

export function captureTempDir() {
  return join(readSetting('tempFolder') || app.getPath('temp'), FOLDER);
}

export function recoveryDirs() {
  return [...new Set([captureTempDir(), join(app.getPath('temp'), FOLDER)])];
}
