/**
 * Webcam settings section (SET-004): default camera (from the real device list),
 * capture resolution and frame rate, and picture-in-picture overlay position and
 * size. These seed the webcam recorder's controls for the next session.
 */
import { useEffect, useState } from 'react';
import { SelectRow } from './rows.jsx';

const DEFAULT_OPTION = ['', 'First available'];

export default function WebcamSettings({ settings, update }) {
  const [cameras, setCameras] = useState([]);

  useEffect(() => {
    window.shakil.camera.listDevices().then((r) => setCameras(r.cameras)).catch(() => {});
  }, []);

  const cameraOptions = [DEFAULT_OPTION, ...cameras.map((c) => [c.deviceId, c.label || 'Camera'])];

  return (
    <section className="setsection">
      <SelectRow label="Default camera" value={settings.cameraDevice}
        onChange={(v) => update('cameraDevice', v)} options={cameraOptions} />
      <SelectRow label="Camera resolution" value={settings.cameraResolution}
        onChange={(v) => update('cameraResolution', v)} options={[['480', '480p'], ['720', '720p'], ['1080', '1080p']]} />
      <SelectRow label="Camera frame rate" value={settings.cameraFrameRate}
        onChange={(v) => update('cameraFrameRate', v)} options={[['15', '15 fps'], ['24', '24 fps'], ['30', '30 fps'], ['60', '60 fps']]} />
      <SelectRow label="Overlay position" value={settings.overlayPosition} onChange={(v) => update('overlayPosition', v)}
        options={[['top-left', 'Top left'], ['top-right', 'Top right'], ['bottom-left', 'Bottom left'], ['bottom-right', 'Bottom right']]} />
      <SelectRow label="Overlay size" value={settings.overlaySize} onChange={(v) => update('overlaySize', v)}
        options={[['15', '15%'], ['20', '20%'], ['25', '25%'], ['33', '33%'], ['50', '50%']]} />
    </section>
  );
}
