/**
 * Recording UI store. Mirrors the authoritative session state received from the
 * main process (state, elapsed time, errors, last finished recording) and holds
 * the user's current selection (source, mode, region) before a session starts.
 */
import { create } from 'zustand';
import { STATES } from '../../../shared/constants/recordingStates.js';
import { CAPTURE_MODES } from '../../../shared/constants/captureModes.js';

export const useRecordingStore = create((set) => ({
  state: STATES.IDLE,
  elapsedMs: 0,
  error: null,
  lastRecording: null,
  sources: { displays: [], windows: [] },
  selectedSourceId: null,
  mode: CAPTURE_MODES.FULLSCREEN,
  region: null,
  micMuted: false,
  cameraMuted: false,
  countdown: 0,
  setCountdown: (countdown) => set({ countdown }),
  setState: (state) => set({ state }),
  setElapsed: (elapsedMs) => set({ elapsedMs }),
  setError: (error) => set({ error }),
  setLastRecording: (lastRecording) => set({ lastRecording }),
  setSources: (sources) => set({ sources }),
  selectSource: (selectedSourceId) => set({ selectedSourceId }),
  setMode: (mode) => set({ mode }),
  setRegion: (region) => set({ region }),
  setMicMuted: (micMuted) => set({ micMuted }),
  setCameraMuted: (cameraMuted) => set({ cameraMuted }),
  reset: () => set({ elapsedMs: 0, error: null }),
}));
