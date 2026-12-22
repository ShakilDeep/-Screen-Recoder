/**
 * Recording transport controls. Renders the live timer (driven by real elapsed
 * capture time from the store) and the Start / Pause / Resume / Stop buttons,
 * enabling each only for states where it is valid. No control is a dead stub.
 */
import { Circle, Mic, MicOff, Pause, Play, Square, Video, VideoOff } from 'lucide-react';
import { STATES } from '../../../../shared/constants/recordingStates.js';
import { formatTime } from '../../features/recording/formatTime.js';

export default function RecordingControls({
  state, elapsedMs, canStart, onStart, onStop, onTogglePause, micEnabled, micMuted, onToggleMic,
  cameraEnabled, cameraMuted, onToggleCamera,
}) {
  const isRecording = state === STATES.RECORDING;
  const isPaused = state === STATES.PAUSED;
  const isActive = isRecording || isPaused;
  const isBusy = state === STATES.PREPARING || state === STATES.STOPPING || state === STATES.FINALIZING;

  return (
    <div className="rec-controls">
      <span className={`rec-timer${isRecording ? ' rec-timer--live' : ''}`}>{formatTime(elapsedMs)}</span>
      {!isActive ? (
        <button className="btn btn--record" disabled={!canStart || isBusy} onClick={onStart}>
          <Circle size={16} /> {isBusy ? 'Preparing…' : 'Start Recording'}
        </button>
      ) : (
        <div className="rec-controls__live">
          <button className="btn" onClick={onTogglePause}>
            {isPaused ? <Play size={16} /> : <Pause size={16} />} {isPaused ? 'Resume' : 'Pause'}
          </button>
          {micEnabled && (
            <button className="btn" onClick={onToggleMic} aria-pressed={micMuted}>
              {micMuted ? <MicOff size={16} /> : <Mic size={16} />} {micMuted ? 'Unmute' : 'Mute'}
            </button>
          )}
          {cameraEnabled && (
            <button className="btn" onClick={onToggleCamera} aria-pressed={cameraMuted}>
              {cameraMuted ? <VideoOff size={16} /> : <Video size={16} />} {cameraMuted ? 'Show cam' : 'Hide cam'}
            </button>
          )}
          <button className="btn btn--stop" onClick={onStop}>
            <Square size={16} /> Stop
          </button>
        </div>
      )}
    </div>
  );
}
