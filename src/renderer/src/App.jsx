/**
 * Root component. Applies the active theme to the document element and renders
 * the application shell (sidebar, top bar, routed content). All view state is
 * driven by the shared UI store.
 */
import { useEffect } from 'react';
import { useUiStore } from './store/uiStore.js';
import AppShell from './components/AppShell.jsx';
import { useRecordingSync } from './features/recording/useRecordingSync.js';
import { handleRecorderEvent } from './features/recording/recorderController.js';
import { applyInterfaceScale } from './features/ui/display.js';

export default function App() {
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  useRecordingSync();

  useEffect(() => window.shakil.recording.onEvent(handleRecorderEvent), []);

  useEffect(() => {
    window.shakil?.settings
      ?.getAll()
      .then((stored) => {
        if (stored?.theme) setTheme(stored.theme);
        applyInterfaceScale(stored?.interfaceScale);
      })
      .catch(() => {});
  }, [setTheme]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <AppShell />;
}
