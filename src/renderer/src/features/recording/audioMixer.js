/**
 * Combines multiple live audio tracks (system loopback + microphone) into one
 * track using the Web Audio API, so a single MediaRecorder encodes both sources
 * mixed together. One track passes through unchanged; the created AudioContext is
 * returned so the caller can close it on cleanup. Also picks an audio-only mime.
 */
export function combineAudioTracks(tracks) {
  const live = tracks.filter(Boolean);
  if (live.length === 0) return { track: null, context: null };
  if (live.length === 1) return { track: live[0], context: null };
  const context = new AudioContext();
  const destination = context.createMediaStreamDestination();
  live.forEach((t) => context.createMediaStreamSource(new MediaStream([t])).connect(destination));
  return { track: destination.stream.getAudioTracks()[0] ?? null, context };
}

export function pickAudioMime() {
  return ['audio/webm;codecs=opus', 'audio/webm'].find((m) => MediaRecorder.isTypeSupported(m)) ?? 'audio/webm';
}
