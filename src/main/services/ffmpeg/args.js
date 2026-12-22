/**
 * Pure FFmpeg argument builders and path validation. Produces argument arrays
 * (never shell strings) for finalizing a captured temp file into the chosen
 * container and for extracting a thumbnail, so invocation stays injection-safe.
 * Audio is resampled with aresample async to reconcile differing device clocks.
 */
import { OUTPUT_FORMATS } from '../../../shared/constants/captureModes.js';
import { RESOLUTIONS } from '../../../shared/constants/processing.js';
import { videoEncoderArgs } from './encoderArgs.js';

function scaleArgs(resolution) {
  const height = RESOLUTIONS[resolution]?.height ?? 0;
  return height > 0 ? ['-vf', `scale=-2:${height}:flags=lanczos`] : [];
}

export function assertSafePath(value, label = 'path') {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Unsafe ${label}: must be a non-empty string`);
  }
  if (value.includes('\0')) {
    throw new Error(`Unsafe ${label}: contains a null byte`);
  }
  return value;
}

function audioArgs({ sampleRate = 48000, channels = 2, bitrate = 160000 } = {}, codec = 'aac') {
  return ['-c:a', codec, '-b:a', `${Math.round(bitrate / 1000)}k`,
    '-af', `aresample=${sampleRate}:async=1000:first_pts=0`, '-ac', String(channels)];
}

export function buildFinalizeArgs(
  inputPath,
  outputPath,
  { format, frameRate, audio, encoder = 'libx264', quality = 'medium', resolution = 'source' } = {},
) {
  assertSafePath(inputPath, 'input');
  assertSafePath(outputPath, 'output');
  const fps = Number.isFinite(frameRate) ? Math.round(frameRate) : 30;
  if (format === 'webm') {
    return ['-y', '-i', inputPath, '-c', 'copy', outputPath];
  }
  const args = ['-y', '-i', inputPath, '-r', String(fps), '-fps_mode', 'cfr',
    ...scaleArgs(resolution), ...videoEncoderArgs(encoder, quality)];
  if ((OUTPUT_FORMATS[format]?.container ?? 'mp4') === 'mp4') {
    args.push('-movflags', '+faststart');
  }
  args.push(...audioArgs(audio), outputPath);
  return args;
}

export function buildAudioFinalizeArgs(inputPath, outputPath, { audioFormat = 'm4a', audio } = {}) {
  assertSafePath(inputPath, 'input');
  assertSafePath(outputPath, 'output');
  const codec = audioFormat === 'webm' ? 'libopus' : 'aac';
  const tail = audioFormat === 'm4a' ? ['-movflags', '+faststart'] : [];
  return ['-y', '-i', inputPath, '-vn', ...audioArgs(audio, codec), ...tail, outputPath];
}

export function buildThumbnailArgs(inputPath, outputPath, { atSeconds = 1 } = {}) {
  assertSafePath(inputPath, 'input');
  assertSafePath(outputPath, 'output');
  const ss = Math.max(0, Number(atSeconds) || 0).toFixed(2);
  return ['-y', '-ss', ss, '-i', inputPath, '-frames:v', '1', '-vf',
    'scale=320:-2:flags=lanczos', outputPath];
}

export function buildProbeArgs(inputPath) {
  assertSafePath(inputPath, 'input');
  return ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', inputPath];
}
