/**
 * Audio-source UI store. Holds the real microphone list, the selected
 * input, quality options seeded from settings, and the system-audio and
 * microphone toggles. It never invents a device the backend did not return.
 */
import { create } from 'zustand';

function pickDefault(list, current) {
  if (current && list.some((d) => d.deviceId === current)) return current;
  return (list.find((d) => d.isDefault) ?? list[0])?.deviceId ?? null;
}

function defaultsFrom(settings) {
  return {
    sampleRate: Number(settings.audioSampleRate) || 48000,
    channels: Number(settings.audioChannels) || 2,
    bitrate: Number(settings.audioBitrate) || 160000,
    selectedInputId: settings.audioInputDevice || null,
  };
}

function seed(state, settings) {
  const seededFrom = JSON.stringify(defaultsFrom(settings));
  if (seededFrom === state.seededFrom) return {};
  const { selectedInputId, ...quality } = defaultsFrom(settings);
  return { ...quality, seededFrom, selectedInputId: selectedInputId ?? state.selectedInputId };
}

export const useAudioStore = create((set) => ({
  inputs: [],
  selectedInputId: null,
  systemAudioEnabled: true,
  micEnabled: false,
  sampleRate: 48000,
  channels: 2,
  bitrate: 160000,
  audioFormat: 'm4a',
  seededFrom: '',
  loading: false,
  error: null,
  selectInput: (selectedInputId) => set({ selectedInputId }),
  setSystemAudioEnabled: (systemAudioEnabled) => set({ systemAudioEnabled }),
  setMicEnabled: (micEnabled) => set({ micEnabled }),
  setSampleRate: (sampleRate) => set({ sampleRate }),
  setChannels: (channels) => set({ channels }),
  setBitrate: (bitrate) => set({ bitrate }),
  setAudioFormat: (audioFormat) => set({ audioFormat }),
  load: async () => {
    set({ loading: true, error: null });
    try {
      const [{ inputs }, settings] = await Promise.all([
        window.shakil.audio.listDevices(),
        window.shakil.settings.getAll(),
      ]);
      set((s) => {
        const seeded = seed(s, settings);
        const wanted = seeded.selectedInputId ?? s.selectedInputId;
        return { ...seeded, inputs, loading: false, selectedInputId: pickDefault(inputs, wanted) };
      });
    } catch {
      set({ loading: false, error: 'Could not list audio devices.' });
    }
  },
}));
