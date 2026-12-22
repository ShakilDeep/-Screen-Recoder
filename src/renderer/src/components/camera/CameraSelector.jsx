/**
 * Camera selector. On mount it loads the real cameras from the main process and
 * lets the user choose one. It re-enumerates automatically on the `devicechange`
 * event (and via a refresh button), so a disconnected or newly connected camera
 * is reflected without restarting the app. Shows an explicit empty state.
 */
import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCameraStore } from '../../store/cameraStore.js';

export default function CameraSelector({ disabled = false }) {
  const { cameras, selectedCameraId, loading, error, selectCamera } = useCameraStore();
  const empty = cameras.length === 0;

  useEffect(() => {
    const reload = () => useCameraStore.getState().load();
    reload();
    navigator.mediaDevices.addEventListener('devicechange', reload);
    return () => navigator.mediaDevices.removeEventListener('devicechange', reload);
  }, []);

  return (
    <section className="camerasel">
      <div className="camerasel__head">
        <h4>Camera</h4>
        <button className="btn btn--ghost" onClick={() => useCameraStore.getState().load()} disabled={loading}>
          <RefreshCw size={14} /> {loading ? 'Scanning…' : 'Refresh'}
        </button>
      </div>
      {error && <p className="camerasel__error">{error}</p>}
      <select
        className="camerasel__select"
        value={selectedCameraId ?? ''}
        disabled={disabled || empty}
        onChange={(e) => selectCamera(e.target.value)}
      >
        {empty ? (
          <option value="">No cameras found</option>
        ) : (
          cameras.map((c) => (
            <option key={`${c.deviceId}:${c.groupId}`} value={c.deviceId}>
              {c.label}
            </option>
          ))
        )}
      </select>
    </section>
  );
}
