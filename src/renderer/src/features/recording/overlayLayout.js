/**
 * Pure geometry for the webcam picture-in-picture overlay: clamps the size
 * fraction to a safe band, derives the overlay pixel width from the canvas, and
 * maps a named corner to its top-left pixel coordinate given an inset. No DOM,
 * so the overlay position and size controls are unit-testable without a browser.
 */
export const OVERLAY_INSET = 16;

export function clampSizePct(sizePct) {
  return Math.min(0.6, Math.max(0.1, Number.isFinite(sizePct) ? sizePct : 0.25));
}

export function overlayWidth(canvasWidth, sizePct) {
  return Math.round(canvasWidth * clampSizePct(sizePct));
}

export function overlayRect(position, w, h, cw, ch, inset = OVERLAY_INSET) {
  const right = cw - w - inset;
  const bottom = ch - h - inset;
  const map = {
    'top-left': [inset, inset],
    'top-right': [right, inset],
    'bottom-left': [inset, bottom],
    'bottom-right': [right, bottom],
  };
  return map[position] ?? map['bottom-right'];
}
