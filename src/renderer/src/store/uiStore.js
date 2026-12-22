/**
 * Global UI store for the renderer shell. Holds the active route and the color
 * theme plus their actions. Kept intentionally small; feature state lives in
 * dedicated stores. Theme persistence moves to settings in milestone 1.6.
 */
import { create } from 'zustand';

export const useUiStore = create((set) => ({
  route: 'home',
  theme: 'light',
  setRoute: (route) => set({ route }),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
}));
