/**
 * Webcam-only recorder page (spec §4.2). Lists real cameras, shows a live
 * preview while idle, exposes resolution/frame-rate and optional audio, then
 * drives a real webcam recording through the recorder hook. Produces a single
 * encoded video file; no control is a dead stub.
 */
import { useShallow } from 'zustand/react/shallow';
import { useCameraStore } from '../store/cameraStore.js';
import { useAudioStore } from '../store/audioStore.js';
import { useRecordingStore } from '../store/recordingStore.js';
import { useRecorder } from '../features/recording/useRecorder.js';
import { readAudioSelection } from '../features/recording/audioSelection.js';
import { STATES } from '../../../shared/constants/recordingStates.js';
import CameraSelector from '../components/camera/CameraSelector.jsx';
import CameraPreview from '../components/camera/CameraPreview.jsx';
import CameraSettings from '../components/camera/CameraSettings.jsx';
import AudioSourceSelector from '../components/audio/AudioSourceSelector.jsx';
import RecordingControls from '../components/recording/RecordingControls.jsx';
import Countdown from '../components/recording/Countdown.jsx';

export default function WebcamRecorderPage() {
  const { selectedCameraId, resolutionId } = useCameraStore();
  const camera = useCameraStore(useShallow((c) => c.cameraOptions()));
  const micEnabled = useAudioStore((a) => a.micEnabled);
  const { state, elapsedMs, error, micMuted, cameraMuted } = useRecordingStore();
  const { start, stop, togglePause, toggleMic, toggleCamera, countdown } = useRecorder();

  const idle = [STATES.IDLE, STATES.COMPLETED, STATES.FAILED].includes(state);

  return (
    <div className="recorder">
      <h2>Webcam Recorder</h2>
      <CameraPreview active={idle} deviceId={selectedCameraId} width={camera.width} height={camera.height}
        frameRate={camera.frameRate} key={resolutionId} />
      <CameraSelector disabled={!idle} />
      <CameraSettings disabled={!idle} />
      <AudioSourceSelector />

      {error && <p className="recorder__error">{error}</p>}

      <RecordingControls
        state={state}
        elapsedMs={elapsedMs}
        canStart={Boolean(selectedCameraId) && idle}
        onStart={() => start({ mode: 'fullscreen', webcamOnly: true, camera, audio: readAudioSelection() })}
        onStop={stop}
        onTogglePause={togglePause}
        micEnabled={micEnabled}
        micMuted={micMuted}
        onToggleMic={toggleMic}
        cameraEnabled
        cameraMuted={cameraMuted}
        onToggleCamera={toggleCamera}
      />
      <Countdown value={countdown} />
    </div>
  );
}
