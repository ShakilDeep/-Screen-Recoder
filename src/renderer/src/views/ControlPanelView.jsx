/**
 * Root component for the floating control panel window. Mirrors the live session
 * state and timer from the main process and forwards pause/resume/stop commands
 * as actions, which main relays to the capturing window. Compact, frameless UI.
 */
import { Pause, Play, Square } from 'lucide-react';
import { useRecordingStore } from '../store/recordingStore.js';
import { useRecordingSync } from '../features/recording/useRecordingSync.js';
import { STATES } from '../../../shared/constants/recordingStates.js';
import { formatTime } from '../features/recording/formatTime.js';

export default function ControlPanelView() {
  useRecordingSync();
  const state = useRecordingStore((s) => s.state);
  const elapsedMs = useRecordingStore((s) => s.elapsedMs);
  const isPaused = state === STATES.PAUSED;

  return (
    <div className="panel">
      <span className={`panel__dot${state === STATES.RECORDING ? ' panel__dot--live' : ''}`} />
      <span className="panel__timer">{formatTime(elapsedMs)}</span>
      <button className="panel__btn" onClick={() => window.shakil.recording.action('toggle-pause')}>
        {isPaused ? <Play size={18} /> : <Pause size={18} />}
      </button>
      <button className="panel__btn panel__btn--stop" onClick={() => window.shakil.recording.action('stop')}>
        <Square size={18} />
      </button>
    </div>
  );
}
