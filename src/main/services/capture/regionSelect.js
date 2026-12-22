/**
 * Coordinates custom-region selection. Opens the transparent overlay on the
 * target display and returns a promise that resolves when the overlay renderer
 * reports a dragged rectangle (or cancellation, including closing the overlay).
 * Only one selection is in flight at a time.
 */
import { openRegionOverlay, closeRegionOverlay } from '../../windows/regionOverlay.js';

let pending = null;

export function selectRegion(displayId) {
  cancelPending();
  const overlay = openRegionOverlay(displayId);
  return new Promise((resolve) => {
    pending = resolve;
    overlay.on('closed', () => {
      if (pending === resolve) {
        pending = null;
        resolve({ canceled: true, region: null });
      }
    });
  });
}

export function resolveRegion(region) {
  if (!pending) {
    closeRegionOverlay();
    return { ok: false };
  }
  const resolve = pending;
  pending = null;
  closeRegionOverlay();
  resolve({ canceled: region == null, region: region ?? null });
  return { ok: true };
}

function cancelPending() {
  if (pending) {
    const resolve = pending;
    pending = null;
    resolve({ canceled: true, region: null });
  }
  closeRegionOverlay();
}
