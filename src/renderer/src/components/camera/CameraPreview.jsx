/**
 * Live camera preview. While active it opens the selected camera at the chosen
 * resolution and frame rate and renders the real feed; it releases the stream
 * when inactive or unmounted so the recorder can claim the device. Maps camera
 * errors (busy, disconnected, denied, missing) to clear, honest messages.
 */
import { useEffect, useRef, useState } from 'react';
import { VideoOff } from 'lucide-react';
import { openCamera } from '../../features/recording/videoPipeline.js';

function messageFor(err) {
  const name = err?.name ?? '';
  if (name === 'NotReadableError' || name === 'TrackStartError') return 'Camera is in use by another application.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'Selected camera is no longer available.';
  if (name === 'NotAllowedError') return 'Camera access was blocked. Allow it in Windows privacy settings.';
  return 'Could not start the camera preview.';
}

export default function CameraPreview({ active, deviceId, width, height, frameRate }) {
  const videoRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let stream = null;
    let cancelled = false;
    setError(null);
    if (!active || !deviceId) return undefined;
    openCamera({ deviceId, width, height, frameRate })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch((err) => !cancelled && setError(messageFor(err)));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active, deviceId, width, height, frameRate]);

  return (
    <div className="campreview">
      {error ? (
        <div className="campreview__error">
          <VideoOff size={22} /> <span>{error}</span>
        </div>
      ) : (
        <video ref={videoRef} className="campreview__video" autoPlay muted playsInline />
      )}
    </div>
  );
}
