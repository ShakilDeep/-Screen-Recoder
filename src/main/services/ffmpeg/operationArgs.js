/**
 * Pure FFmpeg argument builders for the Tools export operations: convert (with
 * optional resolution/quality/encoder change), trim, extract-audio, and merge
 * (concat demuxer). Every builder returns an argument array and includes
 * `-progress pipe:1` so the queue can parse real progress. Never a shell string.
 */
import { assertSafePath } from './args.js';
import { videoEncoderArgs } from './encoderArgs.js';
import { AUDIO_FORMATS, QUALITIES, RESOLUTIONS, VIDEO_FORMATS } from '../../../shared/constants/processing.js';

const PROGRESS = ['-progress', 'pipe:1', '-nostats'];

function scaleArgs(resolution) {
  const height = RESOLUTIONS[resolution]?.height ?? 0;
  return height > 0 ? ['-vf', `scale=-2:${height}:flags=lanczos`] : [];
}

function videoArgs(format, encoder, quality) {
  if (format === 'webm') {
    return ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(QUALITIES[quality]?.crf ?? 23)];
  }
  return videoEncoderArgs(encoder, quality);
}

function audioArgs(format) {
  return format === 'webm' ? ['-c:a', 'libopus', '-b:a', '160k'] : ['-c:a', 'aac', '-b:a', '160k'];
}

function faststart(format) {
  return (VIDEO_FORMATS[format]?.container ?? 'mp4') === 'mp4' ? ['-movflags', '+faststart'] : [];
}

export function buildConvertArgs(input, output, { format = 'mp4', resolution = 'source', quality = 'medium', encoder = 'libx264' } = {}) {
  assertSafePath(input, 'input');
  assertSafePath(output, 'output');
  return ['-y', ...PROGRESS, '-i', input, ...scaleArgs(resolution),
    ...videoArgs(format, encoder, quality), ...audioArgs(format), ...faststart(format), output];
}

export function buildTrimArgs(input, output, { startSec = 0, endSec, format = 'mp4', quality = 'medium', encoder = 'libx264' } = {}) {
  assertSafePath(input, 'input');
  assertSafePath(output, 'output');
  const range = ['-ss', Math.max(0, Number(startSec) || 0).toFixed(3)];
  if (Number.isFinite(endSec) && endSec > startSec) range.push('-to', Number(endSec).toFixed(3));
  return ['-y', ...PROGRESS, '-i', input, ...range,
    ...videoArgs(format, encoder, quality), ...audioArgs(format), ...faststart(format), output];
}

export function buildExtractAudioArgs(input, output, { audioFormat = 'm4a' } = {}) {
  assertSafePath(input, 'input');
  assertSafePath(output, 'output');
  const codec = AUDIO_FORMATS[audioFormat]?.codec ?? 'aac';
  const rate = audioFormat === 'mp3' ? ['-q:a', '2'] : audioFormat === 'wav' ? [] : ['-b:a', '192k'];
  const tail = audioFormat === 'm4a' ? ['-movflags', '+faststart'] : [];
  return ['-y', ...PROGRESS, '-i', input, '-vn', '-c:a', codec, ...rate, ...tail, output];
}

export function buildMergeArgs(listPath, output, { format = 'mp4', quality = 'medium', encoder = 'libx264' } = {}) {
  assertSafePath(listPath, 'list');
  assertSafePath(output, 'output');
  return ['-y', ...PROGRESS, '-f', 'concat', '-safe', '0', '-i', listPath,
    ...videoArgs(format, encoder, quality), ...audioArgs(format), ...faststart(format), output];
}
