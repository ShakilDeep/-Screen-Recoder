/**
 * Capture-mode vocabulary shared by main and renderer. Enumerates the screen
 * capture modes delivered in Milestone 2 and the container/codec defaults used
 * when finalizing, so the renderer and the FFmpeg layer agree on output targets.
 */
export const CAPTURE_MODES = Object.freeze({
  FULLSCREEN: 'fullscreen',
  DISPLAY: 'display',
  WINDOW: 'window',
  REGION: 'region',
});

export const SOURCE_KINDS = Object.freeze({ SCREEN: 'screen', WINDOW: 'window' });

export const OUTPUT_FORMATS = Object.freeze({
  mp4: { extension: 'mp4', container: 'mp4' },
  mkv: { extension: 'mkv', container: 'matroska' },
  webm: { extension: 'webm', container: 'webm' },
});

export function isCaptureMode(value) {
  return Object.values(CAPTURE_MODES).includes(value);
}

export function extensionFor(format) {
  return OUTPUT_FORMATS[format]?.extension ?? 'mp4';
}
