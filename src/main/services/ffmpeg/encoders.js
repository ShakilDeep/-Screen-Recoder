/**
 * Runtime video-encoder detection. Runs `ffmpeg -encoders`, matches the known
 * hardware/software ids against the output, and caches the result. Resolves a
 * user preference ('auto' or a specific id) to an encoder that is actually
 * available, preferring hardware when enabled and always falling back to x264.
 */
import { runFfmpeg } from './ffmpegRunner.js';
import { binariesAvailable } from './binaries.js';
import { VIDEO_ENCODERS } from '../../../shared/constants/processing.js';

let cache = null;

export async function detectVideoEncoders() {
  if (cache) return cache;
  if (!binariesAvailable()) return (cache = ['libx264']);
  let out = '';
  try {
    const { promise } = runFfmpeg(['-hide_banner', '-encoders'], { onStdout: (t) => (out += t) });
    await promise;
  } catch {
    return (cache = ['libx264']);
  }
  const ids = Object.keys(VIDEO_ENCODERS).filter((id) => new RegExp(`\\b${id}\\b`).test(out));
  cache = ids.includes('libx264') ? ids : ['libx264', ...ids];
  return cache;
}

export async function resolveVideoEncoder(preference, hardwareAccel = true) {
  const available = await detectVideoEncoders();
  if (preference && preference !== 'auto' && available.includes(preference)) return preference;
  if (hardwareAccel) {
    const hw = available.find((id) => VIDEO_ENCODERS[id]?.hardware);
    if (hw) return hw;
  }
  return 'libx264';
}

export function clearEncoderCache() {
  cache = null;
}
