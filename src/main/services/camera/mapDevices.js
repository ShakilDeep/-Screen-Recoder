/**
 * Pure normalization of raw MediaDeviceInfo videoinput entries (as returned by
 * the renderer's navigator.mediaDevices.enumerateDevices) into a validated
 * camera list. Supplies a safe fallback label when the OS withholds one. No
 * Electron or DOM imports, so it is unit-testable without a browser.
 */
export function mapCameraDevices(raw) {
  return Array.isArray(raw) ? raw.map(normalize).filter(Boolean) : [];
}

function normalize(device) {
  if (!device || device.kind !== 'videoinput') return null;
  const deviceId = String(device.deviceId ?? '');
  return {
    deviceId,
    groupId: String(device.groupId ?? ''),
    label: labelFor(device, deviceId),
  };
}

function labelFor(device, deviceId) {
  const label = String(device.label ?? '').trim();
  if (label.length > 0) return label;
  const suffix = deviceId ? ` (${deviceId.slice(0, 6)})` : '';
  return `Camera${suffix}`;
}
