/**
 * Screenshot UI store. Holds the chosen capture mode, image format, the
 * selected source/region, the destination folder, and the result of the last
 * capture (saved record or clipboard flag) plus any error. Selection never
 * invents a source the backend did not return.
 */
import { create } from 'zustand';

export const SCREENSHOT_MODES = [
  { id: 'fullscreen', label: 'Full screen' },
  { id: 'display', label: 'Monitor' },
  { id: 'window', label: 'Window' },
  { id: 'region', label: 'Region' },
];

export const useScreenshotStore = create((set) => ({
  mode: 'fullscreen',
  format: 'png',
  selectedSourceId: null,
  region: null,
  savePath: '',
  lastShot: null,
  copied: false,
  busy: false,
  error: null,
  setMode: (mode) => set({ mode, region: null, error: null }),
  setFormat: (format) => set({ format }),
  selectSource: (selectedSourceId) => set({ selectedSourceId }),
  setRegion: (region) => set({ region }),
  setSavePath: (savePath) => set({ savePath }),
  setBusy: (busy) => set({ busy }),
  setResult: ({ lastShot, copied, error }) =>
    set({ busy: false, lastShot: lastShot ?? null, copied: Boolean(copied), error: error ?? null }),
}));
