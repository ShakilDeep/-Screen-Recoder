/**
 * Camera quality controls: a resolution preset and a frame-rate selector bound
 * to the camera store. The chosen values become real getUserMedia constraints
 * on the recorded camera stream, so they affect genuine output, never a label.
 */
import { useCameraStore, CAMERA_RESOLUTIONS, CAMERA_FRAME_RATES } from '../../store/cameraStore.js';

export default function CameraSettings({ disabled = false }) {
  const { resolutionId, frameRate, setResolution, setFrameRate } = useCameraStore();

  return (
    <div className="camquality">
      <label className="camquality__field">
        <span>Resolution</span>
        <select value={resolutionId} disabled={disabled} onChange={(e) => setResolution(e.target.value)}>
          {CAMERA_RESOLUTIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label} ({r.width}×{r.height})
            </option>
          ))}
        </select>
      </label>
      <label className="camquality__field">
        <span>Frame rate</span>
        <select value={frameRate} disabled={disabled} onChange={(e) => setFrameRate(Number(e.target.value))}>
          {CAMERA_FRAME_RATES.map((f) => (
            <option key={f} value={f}>
              {f} fps
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
