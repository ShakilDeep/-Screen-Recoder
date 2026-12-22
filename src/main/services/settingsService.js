/**
 * Settings service. Bridges the app_settings repository and the renderer: merges
 * stored values over defaults (falling back to the Videos folder for an unset
 * save path), reads/writes single keys, and runs the native folder picker.
 */
import { app, dialog, BrowserWindow } from 'electron';
import { DEFAULT_SETTINGS, mergeSettings } from '../../shared/constants/defaultSettings.js';
import { getAllSettings, getSetting, setSetting, clearSettings } from '../database/repositories/settingsRepo.js';
import { applySettingEffect } from './settingsEffects.js';

export function getSettings() {
  return mergeSettings(getAllSettings(), app.getPath('videos'));
}

export function readSetting(key) {
  const value = getSetting(key);
  if (value !== undefined) {
    return value;
  }
  if (key === 'savePath') {
    return app.getPath('videos');
  }
  return DEFAULT_SETTINGS[key] ?? '';
}

export function writeSetting(key, value) {
  setSetting(key, value);
  applySettingEffect(key, value);
  return readSetting(key);
}

export function resetSettings() {
  clearSettings();
  const settings = getSettings();
  applySettingEffect('launchAtStartup', settings.launchAtStartup);
  return settings;
}

export async function chooseDirectory() {
  const parent = BrowserWindow.getFocusedWindow();
  const result = await dialog.showOpenDialog(parent, {
    properties: ['openDirectory', 'createDirectory'],
  });
  return { canceled: result.canceled, path: result.filePaths?.[0] ?? '' };
}
