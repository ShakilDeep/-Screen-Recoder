/**
 * The script injected into the app renderer to enumerate real audio devices.
 * It first opens (then immediately closes) a microphone stream so Chromium
 * populates device labels, then returns the raw audiooutput/audioinput entries.
 * It is a fixed, first-party string with no interpolated input.
 */
export const ENUMERATE_AUDIO_DEVICES = `(async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
  } catch (err) {}
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((d) => d.kind === 'audioinput' || d.kind === 'audiooutput')
    .map((d) => ({ deviceId: d.deviceId, label: d.label, kind: d.kind, groupId: d.groupId }));
})()`;
