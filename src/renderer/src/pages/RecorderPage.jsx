/**
 * Screen recorder page. Lists real capture sources, lets the user pick a display
 * or window (or drag a custom region overlay), then drives a real recording via
 * the recorder hook. The capture mode is derived from the selection, covering
 * full-display, selected-monitor, window, and region capture (spec §2.6).
 */
import { useEffect, useMemo } from 'react';
import { Crop, XCircle } from 'lucide-react';
import { useRecordingStore } from '../store/recordingStore.js';
import { useAudioStore } from '../store/audioStore.js';
import { useRecorder } from '../features/recording/useRecorder.js';
import { readAudioSelection } from '../features/recording/audioSelection.js';
import { STATES } from '../../../shared/constants/recordingStates.js';
import SourceSelector from '../components/recording/SourceSelector.jsx';
import AudioSourceSelector from '../components/audio/AudioSourceSelector.jsx';
import AudioFormatOptions from '../components/audio/AudioFormatOptions.jsx';
import RecordingControls from '../components/recording/RecordingControls.jsx';
import Countdown from '../components/recording/Countdown.jsx';

export default function RecorderPage({ title = 'Screen Recorder' }) {
  const { sources, selectedSourceId, region, state, elapsedMs, error, micMuted } = useRecordingStore();
  const micEnabled = useAudioStore((a) => a.micEnabled);
  const s = useRecordingStore.getState();
  const { start, stop, togglePause, toggleMic, countdown } = useRecorder();

  useEffect(() => {
    window.shakil.capture.listSources().then((list) => {
      s.setSources(list);
      if (!selectedSourceId && list.displays[0]) s.selectSource(list.displays[0].id);
    });
  }, []);

  const selected = useMemo(
    () => [...sources.displays, ...sources.windows].find((x) => x.id === selectedSourceId) ?? null,
    [sources, selectedSourceId],
  );
  const mode = region ? 'region' : !selected ? 'fullscreen'
    : selected.kind === 'window' ? 'window' : selected.primary ? 'fullscreen' : 'display';
  const idle = [STATES.IDLE, STATES.COMPLETED, STATES.FAILED].includes(state);

  const pickRegion = async () => {
    if (!selected || selected.kind !== 'screen') return;
    const res = await window.shakil.capture.selectRegion(selected.displayId);
    if (!res.canceled && res.region) s.setRegion(res.region);
  };

  return (
    <div className="recorder">
      <h2>{title}</h2>
      <SourceSelector sources={sources} selectedId={selectedSourceId} onSelect={(src) => {
        s.selectSource(src.id);
        s.setRegion(null);
      }} />

      <div className="recorder__region">
        <button className="btn" onClick={pickRegion} disabled={!selected || selected.kind !== 'screen' || !idle}>
          <Crop size={16} /> Select Region
        </button>
        {region && (
          <span className="recorder__chip">
            {region.width}×{region.height} @ {region.x},{region.y}
            <button className="recorder__chipx" onClick={() => s.setRegion(null)} aria-label="Clear region">
              <XCircle size={14} />
            </button>
          </span>
        )}
      </div>

      <AudioSourceSelector />
      <AudioFormatOptions />

      {error && <p className="recorder__error">{error}</p>}

      <RecordingControls
        state={state}
        elapsedMs={elapsedMs}
        canStart={Boolean(selected) && idle}
        onStart={() => start({ source: selected, mode, region, audio: readAudioSelection() })}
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
