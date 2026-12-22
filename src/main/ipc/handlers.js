/**
 * Business logic for each IPC channel, keyed by channel id. Handlers receive an
 * already-validated request and return a plain response object that the
 * registration layer validates before it crosses back to the renderer.
 */
import { app } from 'electron';
import { CHANNELS, CONTRACT_VERSION } from '../../shared/constants/ipcChannels.js';
import {
  getSettings,
  readSetting,
  writeSetting,
  chooseDirectory,
  resetSettings,
} from '../services/settingsService.js';
import { RECORDING_HANDLERS } from './recordingHandlers.js';
import { EXPORT_HANDLERS } from './exportHandlers.js';
import { listAudioDevices } from '../services/audio/devices.js';
import { listRenderEndpoints, wasapiAvailable } from '../services/audio/wasapiHelper.js';
import { listCameraDevices } from '../services/camera/devices.js';

export const IPC_HANDLERS = Object.freeze({
  ...RECORDING_HANDLERS,
  ...EXPORT_HANDLERS,
  [CHANNELS.AUDIO_LIST_DEVICES]: async () => listAudioDevices(),
  [CHANNELS.AUDIO_RENDER_ENDPOINTS]: async () => ({
    available: wasapiAvailable(),
    endpoints: await listRenderEndpoints(),
  }),
  [CHANNELS.CAMERA_LIST_DEVICES]: async () => listCameraDevices(),
  [CHANNELS.PING]: async (request) => ({
    ok: true,
    echo: request.message,
    timestamp: Date.now(),
    contractVersion: CONTRACT_VERSION,
  }),

  [CHANNELS.APP_INFO]: async () => ({
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform,
    contractVersion: CONTRACT_VERSION,
  }),

  [CHANNELS.SETTINGS_GET_ALL]: async () => getSettings(),
  [CHANNELS.SETTINGS_GET]: async ({ key }) => ({ key, value: readSetting(key) }),
  [CHANNELS.SETTINGS_SET]: async ({ key, value }) => ({ key, value: writeSetting(key, value) }),
  [CHANNELS.SETTINGS_CHOOSE_DIR]: async () => chooseDirectory(),
  [CHANNELS.SETTINGS_RESET]: async () => resetSettings(),
});
