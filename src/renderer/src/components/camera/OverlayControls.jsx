/**
 * Picture-in-picture overlay controls for screen + webcam recording: the corner
 * the webcam sits in and its size as a fraction of the frame. Both bind to the
 * camera store and feed the real canvas compositor, so they change actual
 * composited output rather than a cosmetic preview.
 */
import { useCameraStore } from '../../store/cameraStore.js';

const POSITIONS = [
  { id: 'top-left', label: 'Top left' },
  { id: 'top-right', label: 'Top right' },
  { id: 'bottom-left', label: 'Bottom left' },
  { id: 'bottom-right', label: 'Bottom right' },
];

export default function OverlayControls({ disabled = false }) {
  const { overlayPosition, overlaySizePct, setOverlayPosition, setOverlaySizePct } = useCameraStore();

  return (
    <div className="camoverlay">
      <label className="camoverlay__field">
        <span>Overlay position</span>
        <select value={overlayPosition} disabled={disabled} onChange={(e) => setOverlayPosition(e.target.value)}>
          {POSITIONS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <label className="camoverlay__field">
        <span>Overlay size: {Math.round(overlaySizePct * 100)}%</span>
        <input
          type="range"
          min="10"
          max="60"
          step="5"
          value={Math.round(overlaySizePct * 100)}
          disabled={disabled}
          onChange={(e) => setOverlaySizePct(Number(e.target.value) / 100)}
        />
      </label>
    </div>
  );
}
