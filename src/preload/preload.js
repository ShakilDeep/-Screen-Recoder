/**
 * Preload bridge for Shakil Screen Recoder. Runs under context isolation and
 * exposes only the narrow, typed `shakil` API over ipcRenderer.invoke. The
 * renderer never receives ipcRenderer, require, or Node globals — only these
 * explicit, promise-returning methods bound to versioned channels.
 */
import { contextBridge, ipcRenderer } from 'electron';
import { CHANNELS, CONTRACT_VERSION } from '../shared/constants/ipcChannels.js';

const api = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  ping: (message) => ipcRenderer.invoke(CHANNELS.PING, { message: String(message ?? '') }),
  getAppInfo: () => ipcRenderer.invoke(CHANNELS.APP_INFO, {}),
  settings: Object.freeze({
    getAll: () => ipcRenderer.invoke(CHANNELS.SETTINGS_GET_ALL, {}),
    get: (key) => ipcRenderer.invoke(CHANNELS.SETTINGS_GET, { key }),
    set: (key, value) => ipcRenderer.invoke(CHANNELS.SETTINGS_SET, { key, value: String(value) }),
    chooseSaveDir: () => ipcRenderer.invoke(CHANNELS.SETTINGS_CHOOSE_DIR, {}),
    reset: () => ipcRenderer.invoke(CHANNELS.SETTINGS_RESET, {}),
  }),
  system: Object.freeze({
    encoders: () => ipcRenderer.invoke(CHANNELS.SYSTEM_ENCODERS, {}),
  }),
  export: Object.freeze({
    probe: (path) => ipcRenderer.invoke(CHANNELS.EXPORT_PROBE, { path }),
    pickSources: (multi) => ipcRenderer.invoke(CHANNELS.EXPORT_PICK_SOURCES, { multi: Boolean(multi) }),
    pickDest: (defaultPath, extension) =>
      ipcRenderer.invoke(CHANNELS.EXPORT_PICK_DEST, { defaultPath: String(defaultPath ?? ''), extension }),
    start: (spec) => ipcRenderer.invoke(CHANNELS.EXPORT_START, { spec }),
    list: () => ipcRenderer.invoke(CHANNELS.EXPORT_LIST, {}),
    cancel: (id) => ipcRenderer.invoke(CHANNELS.EXPORT_CANCEL, { id }),
    clear: () => ipcRenderer.invoke(CHANNELS.EXPORT_CLEAR, {}),
    onEvent: (callback) => {
      const listener = (_event, payload) => callback(payload);
      ipcRenderer.on(CHANNELS.EXPORT_EVENT, listener);
      return () => ipcRenderer.removeListener(CHANNELS.EXPORT_EVENT, listener);
    },
  }),
  audio: Object.freeze({
    listDevices: () => ipcRenderer.invoke(CHANNELS.AUDIO_LIST_DEVICES, {}),
    renderEndpoints: () => ipcRenderer.invoke(CHANNELS.AUDIO_RENDER_ENDPOINTS, {}),
  }),
  camera: Object.freeze({
    listDevices: () => ipcRenderer.invoke(CHANNELS.CAMERA_LIST_DEVICES, {}),
  }),
  capture: Object.freeze({
    listSources: () => ipcRenderer.invoke(CHANNELS.CAPTURE_LIST_SOURCES, {}),
    selectRegion: (displayId) => ipcRenderer.invoke(CHANNELS.CAPTURE_SELECT_REGION, { displayId }),
    reportRegion: (region) => ipcRenderer.invoke(CHANNELS.CAPTURE_REGION_RESULT, { region }),
  }),
  recording: Object.freeze({
    prepare: (options) => ipcRenderer.invoke(CHANNELS.RECORDING_PREPARE, { options }),
    started: (sessionId) => ipcRenderer.invoke(CHANNELS.RECORDING_STARTED, { sessionId }),
    chunk: (sessionId, chunk) => ipcRenderer.invoke(CHANNELS.RECORDING_CHUNK, { sessionId, chunk }),
    pause: (sessionId) => ipcRenderer.invoke(CHANNELS.RECORDING_PAUSE, { sessionId }),
    resume: (sessionId) => ipcRenderer.invoke(CHANNELS.RECORDING_RESUME, { sessionId }),
    stop: (sessionId) => ipcRenderer.invoke(CHANNELS.RECORDING_STOP, { sessionId }),
    finalize: (sessionId, meta) =>
      ipcRenderer.invoke(CHANNELS.RECORDING_FINALIZE, { sessionId, ...meta }),
    cancel: (sessionId) => ipcRenderer.invoke(CHANNELS.RECORDING_CANCEL, { sessionId }),
    action: (action) => ipcRenderer.invoke(CHANNELS.RECORDING_ACTION, { action }),
    abandon: (sessionId) => ipcRenderer.invoke(CHANNELS.RECORDING_ABANDON, { sessionId }),
    status: () => ipcRenderer.invoke(CHANNELS.RECORDING_STATUS, {}),
    onEvent: (callback) => {
      const listener = (_event, payload) => callback(payload);
      ipcRenderer.on(CHANNELS.RECORDING_EVENT, listener);
      return () => ipcRenderer.removeListener(CHANNELS.RECORDING_EVENT, listener);
    },
  }),
  library: Object.freeze({
    list: (mediaType) => ipcRenderer.invoke(CHANNELS.LIBRARY_LIST, mediaType ? { mediaType } : {}),
    items: () => ipcRenderer.invoke(CHANNELS.LIBRARY_ITEMS, {}),
    rename: (kind, id, name) => ipcRenderer.invoke(CHANNELS.LIBRARY_RENAME, { kind, id, name }),
    remove: (kind, id, deleteFile) => ipcRenderer.invoke(CHANNELS.LIBRARY_DELETE, { kind, id, deleteFile }),
    reveal: (path) => ipcRenderer.invoke(CHANNELS.LIBRARY_REVEAL, { path }),
    recoverable: () => ipcRenderer.invoke(CHANNELS.LIBRARY_RECOVERABLE, {}),
    recover: (sessionId) => ipcRenderer.invoke(CHANNELS.LIBRARY_RECOVER, { sessionId }),
    discard: (sessionId) => ipcRenderer.invoke(CHANNELS.LIBRARY_DISCARD, { sessionId }),
  }),
  screenshot: Object.freeze({
    capture: (options) => ipcRenderer.invoke(CHANNELS.SCREENSHOT_CAPTURE, { options }),
  }),
});

contextBridge.exposeInMainWorld('shakil', api);
