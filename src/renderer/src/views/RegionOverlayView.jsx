/**
 * Root component for the transparent region-selection overlay window. The user
 * drags a rectangle over the real display; on confirm it reports the region in
 * captured device pixels (CSS size × display scale factor) back to main, or
 * null on cancel. Escape cancels.
 */
import { useEffect, useRef, useState } from 'react';

const scaleFactor = Number(new URLSearchParams(window.location.search).get('scale')) || 1;

export default function RegionOverlayView() {
  const [rect, setRect] = useState(null);
  const origin = useRef(null);

  const finish = (region) => window.shakil.capture.reportRegion(region);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && finish(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const down = (e) => {
    origin.current = { x: e.clientX, y: e.clientY };
    setRect({ x: e.clientX, y: e.clientY, width: 0, height: 0 });
  };
  const move = (e) => {
    if (!origin.current) return;
    const o = origin.current;
    setRect({
      x: Math.min(o.x, e.clientX),
      y: Math.min(o.y, e.clientY),
      width: Math.abs(e.clientX - o.x),
      height: Math.abs(e.clientY - o.y),
    });
  };
  const up = () => (origin.current = null);

  const confirm = () => {
    if (!rect || rect.width < 8 || rect.height < 8) return finish(null);
    finish({
      x: Math.round(rect.x * scaleFactor),
      y: Math.round(rect.y * scaleFactor),
      width: Math.round(rect.width * scaleFactor),
      height: Math.round(rect.height * scaleFactor),
    });
  };

  return (
    <div className="region" onMouseDown={down} onMouseMove={move} onMouseUp={up}>
      {rect && (
        <div
          className="region__box"
          style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
        />
      )}
      <div className="region__bar">
        <span>Drag to select a region · Esc to cancel</span>
        <button className="btn" onMouseDown={(e) => e.stopPropagation()} onClick={confirm}>Confirm</button>
        <button className="btn" onMouseDown={(e) => e.stopPropagation()} onClick={() => finish(null)}>Cancel</button>
      </div>
    </div>
  );
}
