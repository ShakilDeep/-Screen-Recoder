/**
 * Default application settings and the allowed setting keys, shared by the main
 * process (service + IPC validation) and the renderer. All values are stored as
 * strings in app_settings. mergeSettings layers stored values over defaults.
 * Grouped by the Settings sections: general, recording, audio, webcam, hotkeys,
 * output, advanced.
 */
export const SETTING_KEYS = Object.freeze({
  SAVE_PATH: 'savePath',
  THEME: 'theme',
  OUTPUT_FORMAT: 'outputFormat',
  FRAME_RATE: 'frameRate',
  COUNTDOWN_SECONDS: 'countdownSeconds',
  LANGUAGE: 'language',
  INTERFACE_SCALE: 'interfaceScale',
  LAUNCH_AT_STARTUP: 'launchAtStartup',
  MINIMIZE_TO_TRAY: 'minimizeToTray',
  SHOW_COUNTDOWN: 'showCountdown',
  AUTO_CHECK_UPDATES: 'autoCheckUpdates',
  NOTIFICATIONS: 'notifications',
  CAPTURE_CURSOR: 'captureCursor',
  RESOLUTION: 'resolution',
  VIDEO_QUALITY: 'videoQuality',
  VIDEO_ENCODER: 'videoEncoder',
  HARDWARE_ACCELERATION: 'hardwareAcceleration',
  AUDIO_SAMPLE_RATE: 'audioSampleRate',
  AUDIO_CHANNELS: 'audioChannels',
  AUDIO_BITRATE: 'audioBitrate',
  AUDIO_INPUT_DEVICE: 'audioInputDevice',
  AUDIO_OUTPUT_DEVICE: 'audioOutputDevice',
  CAMERA_DEVICE: 'cameraDevice',
  CAMERA_RESOLUTION: 'cameraResolution',
  CAMERA_FRAME_RATE: 'cameraFrameRate',
  OVERLAY_POSITION: 'overlayPosition',
  OVERLAY_SIZE: 'overlaySize',
  HOTKEY_STOP: 'hotkeyStop',
  HOTKEY_PAUSE: 'hotkeyPause',
  TEMP_FOLDER: 'tempFolder',
  AUTO_STOP_SECONDS: 'autoStopSeconds',
});

export const DEFAULT_SETTINGS = Object.freeze({
  savePath: '',
  theme: 'light',
  outputFormat: 'mp4',
  frameRate: '30',
  countdownSeconds: '3',
  language: 'en',
  interfaceScale: '100',
  launchAtStartup: 'false',
  minimizeToTray: 'false',
  showCountdown: 'true',
  autoCheckUpdates: 'false',
  notifications: 'true',
  captureCursor: 'true',
  resolution: 'source',
  videoQuality: 'medium',
  videoEncoder: 'auto',
  hardwareAcceleration: 'true',
  audioSampleRate: '48000',
  audioChannels: '2',
  audioBitrate: '160000',
  audioInputDevice: '',
  audioOutputDevice: '',
  cameraDevice: '',
  cameraResolution: '720',
  cameraFrameRate: '30',
  overlayPosition: 'bottom-right',
  overlaySize: '25',
  hotkeyStop: 'Control+Shift+F9',
  hotkeyPause: 'Control+Shift+F10',
  tempFolder: '',
  autoStopSeconds: '0',
});

export function mergeSettings(stored, fallbackSavePath) {
  const merged = { ...DEFAULT_SETTINGS, ...stored };
  if (!merged.savePath) {
    merged.savePath = fallbackSavePath ?? '';
  }
  return merged;
}
