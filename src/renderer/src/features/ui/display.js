/**
 * Applies the interface-scaling preference by setting the document zoom factor.
 * Values are percentages (100 = default); unknown or out-of-range values clamp
 * to a sensible range so a bad stored value can never make the UI unusable.
 */
export function applyInterfaceScale(value) {
  const percent = Number(value) || 100;
  const clamped = Math.min(200, Math.max(75, percent));
  document.documentElement.style.zoom = `${clamped}%`;
}
