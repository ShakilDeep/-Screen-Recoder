/**
 * Screen + webcam recorder page (spec §4.2/§4.3). Picks a real screen source
 * and a real camera, configures the picture-in-picture overlay corner and size,
 * previews the camera while idle, then records both into one composited video
 * via the recorder hook. Every control drives genuine capture output.
 */
import { useShallow } from 'zustand/react/shallow';
import { useEffect, useMemo } from 'react';
import { useRecordingStore } from '../store/recordingStore.js';
import { useCameraStore } from '../store/cameraStore.js';
import { useAudioStore } from '../store/audioStore.js';
import { useRecorder } from '../features/recording/useRecorder.js';
import { readAudioSelection } from '../features/recording/audioSelection.js';
import { STATES } from '../../../shared/constants/recordingStates.js';
import SourceSelector from '../components/recording/SourceSelector.jsx';
import CameraSelector from '../components/camera/CameraSelector.jsx';
import CameraPreview from '../components/camera/CameraPreview.jsx';
import OverlayControls from '../components/camera/OverlayControls.jsx';
import AudioSourceSelector from '../components/audio/AudioSourceSelector.jsx';
import RecordingControls from '../components/recording/RecordingControls.jsx';
import Countdown from '../components/recording/Countdown.jsx';

export default function ScreenWebcamRecorderPage() {
  const { sources, selectedSourceId, state, elapsedMs, error, micMuted, cameraMuted } = useRecordingStore();
  const { selectedCameraId, resolutionId } = useCameraStore();
  const camera = useCameraStore(useShallow((c) => c.cameraOptions()));
  const overlay = useCameraStore(useShallow((c) => c.overlayOptions()));
  const micEnabled = useAudioStore((a) => a.micEnabled);
  const rs = useRecordingStore.getState();
  const { start, stop, togglePause, toggleMic, toggleCamera, countdown } = useRecorder();

  useEffect(() => {
    window.shakil.capture.listSources().then((list) => {
      rs.setSources(list);
      if (!selectedSourceId && list.displays[0]) rs.selectSource(list.displays[0].id);
    });
  }, []);

  const selected = useMemo(
    () => [...sources.displays, ...sources.windows].find((x) => x.id === selectedSourceId) ?? null,
    [sources, selectedSourceId],
  );
  const mode = !selected ? 'fullscreen' : selected.kind === 'window' ? 'window' : selected.primary ? 'fullscreen' : 'display';
  const idle = [STATES.IDLE, STATES.COMPLETED, STATES.FAILED].includes(state);

  return (
    <div className="recorder">
      <h2>Screen + Webcam</h2>
      <SourceSelector sources={sources} selectedId={selectedSourceId} onSelect={(src) => rs.selectSource(src.id)} />
      <CameraPreview active={idle} deviceId={selectedCameraId} width={camera.width} height={camera.height}
        frameRate={camera.frameRate} key={resolutionId} />
      <CameraSelector disabled={!idle} />
      <OverlayControls disabled={!idle} />
      <AudioSourceSelector />

      {error && <p className="recorder__error">{error}</p>}

      <RecordingControls
        state={state}
        elapsedMs={elapsedMs}
        canStart={Boolean(selected) && Boolean(selectedCameraId) && idle}
        onStart={() =>
          start({ source: selected, mode, screenWebcam: true, camera, overlay, audio: readAudioSelection() })
        }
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
