/**
 * React hook that drives a live input-level meter for a microphone device. When
 * active, it opens a real getUserMedia stream for the device, attaches the
 * sample-based level meter, and polls it on each animation frame. It stops the
 * stream and meter on teardown or when inactive, so no device stays held open.
 */
import { useEffect, useState } from 'react';
import { createLevelMeter } from '../features/recording/audioMeter.js';

export function useLevelMeter({ active, deviceId }) {
  const [level, setLevel] = useState({ rms: 0, peak: 0 });

  useEffect(() => {
    if (!active) {
      setLevel({ rms: 0, peak: 0 });
      return undefined;
    }
    let meter = null;
    let stream = null;
    let raf = 0;
    let cancelled = false;

    navigator.mediaDevices
      .getUserMedia({ audio: deviceId ? { deviceId: { exact: deviceId } } : true })
      .then((opened) => {
        if (cancelled) return opened.getTracks().forEach((t) => t.stop());
        stream = opened;
        meter = createLevelMeter(opened);
        const tick = () => {
          setLevel(meter.read());
          raf = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch(() => setLevel({ rms: 0, peak: 0 }));

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      meter?.stop();
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active, deviceId]);

  return level;
}
