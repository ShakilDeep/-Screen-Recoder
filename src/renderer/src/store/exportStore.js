/**
 * Export (Tools) store. Loads the persisted export-job list and the detected
 * encoders from main, mirrors live job events, and drives new jobs: `start`
 * opens the native destination picker then submits the spec to the queue. Never
 * fabricates job state — the list always reflects the main-process queue.
 */
import { create } from 'zustand';

export const useExportStore = create((set) => ({
  jobs: [],
  encoders: ['libx264'],
  load: async () => {
    try {
      const [jobs, encoders] = await Promise.all([
        window.shakil.export.list(),
        window.shakil.system.encoders(),
      ]);
      set({ jobs: jobs.jobs, encoders: encoders.encoders });
    } catch {
      /* leave defaults */
    }
  },
  setJobs: (jobs) => set({ jobs }),
  cancel: (id) => window.shakil.export.cancel(id),
  clear: () => window.shakil.export.clear(),
  start: async (spec, extension, defaultName) => {
    const dest = await window.shakil.export.pickDest(defaultName, extension);
    if (dest.canceled || !dest.path) return { canceled: true };
    return window.shakil.export.start({ ...spec, destinationPath: dest.path });
  },
}));
