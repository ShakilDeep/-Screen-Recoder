/**
 * The script injected into the app renderer to enumerate real camera devices.
 * It first opens (then immediately closes) a camera stream so Chromium populates
 * device labels, then returns the raw videoinput entries. It is a fixed,
 * first-party string with no interpolated input.
 */
export const ENUMERATE_CAMERA_DEVICES = `(async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach((track) => track.stop());
  } catch (err) {}
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((d) => d.kind === 'videoinput')
    .map((d) => ({ deviceId: d.deviceId, label: d.label, kind: d.kind, groupId: d.groupId }));
})()`;
