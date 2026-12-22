/**
 * Settings store. Loads all persisted settings and the detected encoders from
 * main, writes a single key straight back to SQLite (keeping the local copy in
 * sync with what the service returns), and resets every key to defaults. The UI
 * always reflects the real stored values.
 */
import { create } from 'zustand';

export const useSettingsStore = create((set) => ({
  settings: null,
  encoders: ['libx264'],
  load: async () => {
    const settings = await window.shakil.settings.getAll();
    const encoders = await window.shakil.system.encoders().catch(() => ({ encoders: ['libx264'] }));
    set({ settings, encoders: encoders.encoders });
  },
  update: async (key, value) => {
    const result = await window.shakil.settings.set(key, String(value));
    const stored = result?.value ?? String(value);
    set((state) => ({ settings: { ...state.settings, [key]: stored } }));
    return stored;
  },
  reset: async () => {
    const settings = await window.shakil.settings.reset();
    set({ settings });
    return settings;
  },
}));
