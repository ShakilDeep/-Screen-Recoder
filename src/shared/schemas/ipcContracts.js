/**
 * Zod request/response schemas for every IPC channel, keyed by channel id. The
 * main process validates inbound requests and outbound responses against these
 * contracts, so the renderer can never drive handlers with unexpected payloads.
 */
import { z } from 'zod';
import { CHANNELS } from '../constants/ipcChannels.js';
import { SETTING_KEYS } from '../constants/defaultSettings.js';
import { RECORDING_CONTRACTS } from './recordingContracts.js';
import { AUDIO_CONTRACTS } from './audioContracts.js';
import { CAMERA_CONTRACTS } from './cameraContracts.js';
import { EXPORT_CONTRACTS } from './exportContracts.js';

const settingKey = z.enum(Object.values(SETTING_KEYS));

const pingContract = {
  request: z.object({ message: z.string().max(1000) }),
  response: z.object({
    ok: z.literal(true),
    echo: z.string(),
    timestamp: z.number().int().nonnegative(),
    contractVersion: z.string(),
  }),
};

const appInfoContract = {
  request: z.object({}),
  response: z.object({
    name: z.string(),
    version: z.string(),
    platform: z.string(),
    contractVersion: z.string(),
  }),
};

const settingPair = z.object({ key: settingKey, value: z.string() });

const settingsContracts = {
  [CHANNELS.SETTINGS_GET_ALL]: {
    request: z.object({}),
    response: z.record(z.string(), z.string()),
  },
  [CHANNELS.SETTINGS_GET]: {
    request: z.object({ key: settingKey }),
    response: settingPair,
  },
  [CHANNELS.SETTINGS_SET]: {
    request: z.object({ key: settingKey, value: z.string().max(4096) }),
    response: settingPair,
  },
  [CHANNELS.SETTINGS_CHOOSE_DIR]: {
    request: z.object({}),
    response: z.object({ canceled: z.boolean(), path: z.string() }),
  },
  [CHANNELS.SETTINGS_RESET]: {
    request: z.object({}),
    response: z.record(z.string(), z.string()),
  },
};

export const IPC_CONTRACTS = Object.freeze({
  [CHANNELS.PING]: pingContract,
  [CHANNELS.APP_INFO]: appInfoContract,
  ...settingsContracts,
  ...RECORDING_CONTRACTS,
  ...AUDIO_CONTRACTS,
  ...CAMERA_CONTRACTS,
  ...EXPORT_CONTRACTS,
});
