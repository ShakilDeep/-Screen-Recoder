/**
 * Audio Recorder page (spec §3.4). Records audio only — system loopback and/or
 * microphone, mixed into one track — with no video, producing a valid audio file
 * (M4A/AAC or WebM/Opus). Reuses the real recorder hook and audio source/quality
 * selectors; Start is disabled until at least one audio source is enabled.
 */
import { useAudioStore } from '../store/audioStore.js';
import { useRecordingStore } from '../store/recordingStore.js';
import { useRecorder } from '../features/recording/useRecorder.js';
import { STATES } from '../../../shared/constants/recordingStates.js';
import AudioSourceSelector from '../components/audio/AudioSourceSelector.jsx';
import AudioFormatOptions from '../components/audio/AudioFormatOptions.jsx';
import RecordingControls from '../components/recording/RecordingControls.jsx';
import Countdown from '../components/recording/Countdown.jsx';

export default function AudioRecorderPage() {
  const { state, elapsedMs, error, micMuted } = useRecordingStore();
  const { systemAudioEnabled, micEnabled } = useAudioStore();
  const { start, stop, togglePause, toggleMic, countdown } = useRecorder();
  const idle = [STATES.IDLE, STATES.COMPLETED, STATES.FAILED].includes(state);

  const audioSelection = () => {
    const a = useAudioStore.getState();
    return {
      system: a.systemAudioEnabled,
      mic: a.micEnabled,
      micDeviceId: a.selectedInputId || undefined,
      sampleRate: a.sampleRate,
      channels: a.channels,
      bitrate: a.bitrate,
    };
  };

  const onStart = () =>
    start({ source: null, mode: 'fullscreen', audio: audioSelection(), audioOnly: true, audioFormat: useAudioStore.getState().audioFormat });

  return (
    <div className="recorder">
      <h2>Audio Recorder</h2>
      <p className="recorder__hint">Capture system sound and/or your microphone to an audio file — no video.</p>
      <AudioSourceSelector />
      <AudioFormatOptions showContainer />
      {error && <p className="recorder__error">{error}</p>}
      <RecordingControls
        state={state}
        elapsedMs={elapsedMs}
        canStart={idle && (systemAudioEnabled || micEnabled)}
        onStart={onStart}
        onStop={stop}
        onTogglePause={togglePause}
        micEnabled={micEnabled}
        micMuted={micMuted}
        onToggleMic={toggleMic}
      />
      <Countdown value={countdown} />
    </div>
  );
}
