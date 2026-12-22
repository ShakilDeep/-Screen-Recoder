/**
 * Subscribes the renderer to the main process's recording lifecycle events and
 * mirrors them into the shared recording store (state, elapsed time, finished
 * recording). Also pulls the authoritative status once on mount so a freshly
 * opened window (including the control panel) reflects an in-progress session.
 */
import { useEffect } from 'react';
import { useRecordingStore } from '../../store/recordingStore.js';

export function useRecordingSync() {
  useEffect(() => {
    const store = useRecordingStore.getState();
    window.shakil?.recording?.status().then((st) => {
      store.setState(st.state);
      store.setElapsed(st.elapsedMs);
    }).catch(() => {});

    return window.shakil?.recording?.onEvent((ev) => {
      const s = useRecordingStore.getState();
      if (ev.type === 'state') {
        s.setState(ev.state);
        s.setElapsed(ev.elapsedMs ?? 0);
      } else if (ev.type === 'tick') {
        s.setElapsed(ev.elapsedMs);
      } else if (ev.type === 'completed') {
        s.setLastRecording(ev.recording);
      }
    });
  }, []);
}
