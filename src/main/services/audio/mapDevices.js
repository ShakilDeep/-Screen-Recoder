/**
 * Pure normalization of raw MediaDeviceInfo entries (as returned by the
 * renderer's navigator.mediaDevices.enumerateDevices) into validated audio
 * output/input lists. Supplies safe fallback labels when the OS withholds one
 * and flags Chromium's synthetic default endpoint. No Electron or DOM imports.
 */
import { AUDIO_KINDS } from '../../../shared/schemas/audioShapes.js';

const FALLBACK = { [AUDIO_KINDS.OUTPUT]: 'Speakers', [AUDIO_KINDS.INPUT]: 'Microphone' };

export function splitAudioDevices(raw) {
  const devices = Array.isArray(raw) ? raw.map(normalize).filter(Boolean) : [];
  return {
    outputs: devices.filter((d) => d.kind === AUDIO_KINDS.OUTPUT),
    inputs: devices.filter((d) => d.kind === AUDIO_KINDS.INPUT),
  };
}

function normalize(device) {
  if (!device || (device.kind !== AUDIO_KINDS.OUTPUT && device.kind !== AUDIO_KINDS.INPUT)) {
    return null;
  }
  const deviceId = String(device.deviceId ?? '');
  return {
    deviceId,
    kind: device.kind,
    groupId: String(device.groupId ?? ''),
    isDefault: deviceId === 'default',
    label: labelFor(device, deviceId),
  };
}

function labelFor(device, deviceId) {
  const label = String(device.label ?? '').trim();
  if (label.length > 0) return label;
  if (deviceId === 'default') return 'System default';
  if (deviceId === 'communications') return 'Communications device';
  const suffix = deviceId ? ` (${deviceId.slice(0, 6)})` : '';
  return `${FALLBACK[device.kind]}${suffix}`;
}
