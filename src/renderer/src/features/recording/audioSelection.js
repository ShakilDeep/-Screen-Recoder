/**
 * Reads the current audio selection from the audio store into the shape the
 * recorder expects. Shared by every recorder page so system-audio and
 * microphone choices are assembled identically, with no per-page duplication.
 */
import { useAudioStore } from '../../store/audioStore.js';

export function readAudioSelection() {
  const a = useAudioStore.getState();
  return {
    system: a.systemAudioEnabled,
    mic: a.micEnabled,
    micDeviceId: a.selectedInputId || undefined,
    sampleRate: a.sampleRate,
    channels: a.channels,
    bitrate: a.bitrate,
  };
}
