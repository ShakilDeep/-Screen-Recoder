/**
 * Audio-source selector. On mount it loads the real playback and capture
 * devices from the main process and lets the user toggle system audio (the default
 * output) and the microphone, and choose the microphone. It re-enumerates automatically on the
 * `devicechange` event (and via a refresh button), so disconnected or newly
 * connected devices are reflected without restarting the app.
 */
import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAudioStore } from '../../store/audioStore.js';
import DeviceRow from './DeviceRow.jsx';
import LevelMeter from './LevelMeter.jsx';

export default function AudioSourceSelector() {
  const store = useAudioStore();

  useEffect(() => {
    const reload = () => useAudioStore.getState().load();
    reload();
    navigator.mediaDevices.addEventListener('devicechange', reload);
    return () => navigator.mediaDevices.removeEventListener('devicechange', reload);
  }, []);

  return (
    <section className="audiosel">
      <div className="audiosel__head">
        <h4>Audio</h4>
        <button
          className="btn btn--ghost"
          onClick={() => useAudioStore.getState().load()}
          disabled={store.loading}
        >
          <RefreshCw size={14} /> {store.loading ? 'Scanning…' : 'Refresh'}
        </button>
      </div>
      {store.error && <p className="audiosel__error">{store.error}</p>}
      <div className="audiorow">
        <label className="audiorow__toggle">
          <input type="checkbox" checked={store.systemAudioEnabled}
            onChange={(e) => store.setSystemAudioEnabled(e.target.checked)} />
          <span>System audio (default output device)</span>
        </label>
      </div>
      <DeviceRow
        title="Microphone"
        devices={store.inputs}
        value={store.selectedInputId}
        enabled={store.micEnabled}
        onToggle={store.setMicEnabled}
        onChange={store.selectInput}
      />
      {store.micEnabled && <LevelMeter active={store.micEnabled} deviceId={store.selectedInputId} />}
    </section>
  );
}
