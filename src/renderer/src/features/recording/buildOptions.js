/**
 * Pure builder that assembles the recording options payload from the user's
 * current selection and persisted settings, matching the IPC options contract.
 * Omits optional fields when absent so schema validation stays strict.
 */
export function buildRecordingOptions({
  mode, sourceId, displayId, region, settings, audio, audioOnly, audioFormat, webcamOnly, screenWebcam, camera, overlay,
}) {
  return {
    mode,
    sourceId: sourceId || '',
    displayId: displayId || undefined,
    region: region || undefined,
    format: settings?.outputFormat || 'mp4',
    audioOnly: Boolean(audioOnly),
    audioFormat: audioFormat || 'm4a',
    webcamOnly: Boolean(webcamOnly),
    screenWebcam: Boolean(screenWebcam),
    camera: webcamOnly || screenWebcam ? camera || {} : undefined,
    overlay: overlay || undefined,
    frameRate: Number(settings?.frameRate) || 30,
    savePath: settings?.savePath || '',
    captureCursor: settings?.captureCursor !== 'false',
    countdownSeconds: settings?.showCountdown === 'false' ? 0 : Number(settings?.countdownSeconds) || 0,
    resolution: settings?.resolution || 'source',
    videoQuality: settings?.videoQuality || 'medium',
    videoEncoder: settings?.videoEncoder || 'auto',
    hardwareAccel: settings?.hardwareAcceleration !== 'false',
    autoStopSeconds: Number(settings?.autoStopSeconds) || 0,
    audio: {
      system: Boolean(audio?.system),
      systemDeviceId: audio?.systemDeviceId || undefined,
      mic: Boolean(audio?.mic),
      micDeviceId: audio?.micDeviceId || undefined,
      sampleRate: pickRate(audio?.sampleRate, settings?.audioSampleRate),
      channels: pickChannels(audio?.channels, settings?.audioChannels),
      bitrate: Number(audio?.bitrate) || Number(settings?.audioBitrate) || 160000,
    },
  };
}

function pickRate(selected, fallback) {
  const value = Number(selected) || Number(fallback) || 48000;
  return value === 44100 ? 44100 : 48000;
}

function pickChannels(selected, fallback) {
  const value = Number(selected) || Number(fallback) || 2;
  return value === 1 ? 1 : 2;
}
