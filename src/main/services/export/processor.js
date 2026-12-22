/**
 * Turns an export job spec into a ready-to-run FFmpeg invocation: resolves the
 * actual video encoder, probes source durations for a real progress total,
 * writes the concat list for merges, and selects the operation's argument
 * builder. Never touches source files. Returns args, total duration and cleanup.
 */
import { existsSync } from 'node:fs';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { app } from 'electron';
import { samePath } from '../files/paths.js';
import { probeFile } from '../ffmpeg/ffprobe.js';
import { resolveVideoEncoder } from '../ffmpeg/encoders.js';
import {
  buildConvertArgs, buildTrimArgs, buildExtractAudioArgs, buildMergeArgs,
} from '../ffmpeg/operationArgs.js';
import { OPERATIONS } from '../../../shared/constants/processing.js';

export async function validateSpec(spec) {
  if (!spec.sources?.length) throw new Error('No source file selected.');
  for (const source of spec.sources) {
    if (!existsSync(source)) throw new Error(`Source not found: ${source}`);
  }
  if (spec.sources.some((source) => samePath(source, spec.destinationPath))) {
    throw new Error('Choose an output path different from the source file.');
  }
  await mkdir(dirname(spec.destinationPath), { recursive: true });
}

async function sumDuration(paths) {
  let total = 0;
  for (const path of paths) total += (await probeFile(path)).durationMs ?? 0;
  return total;
}

export async function prepareJob(spec) {
  const { operation, sources, destinationPath, format, params = {} } = spec;
  const encoder = await resolveVideoEncoder(spec.encoderPref, spec.hardwareAccel !== false);
  const noop = async () => {};

  if (operation === OPERATIONS.MERGE) {
    const listPath = join(app.getPath('temp'), `shakil-merge-${spec.id}-${Date.now()}.txt`);
    const body = sources.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n');
    await writeFile(listPath, body, 'utf8');
    return {
      args: buildMergeArgs(listPath, destinationPath, { format, quality: params.quality, encoder }),
      totalMs: await sumDuration(sources), encoder, cleanup: () => rm(listPath, { force: true }),
    };
  }

  const src = sources[0];
  const meta = await probeFile(src);
  if (operation === OPERATIONS.EXTRACT_AUDIO) {
    return {
      args: buildExtractAudioArgs(src, destinationPath, { audioFormat: params.audioFormat }),
      totalMs: meta.durationMs ?? 0, encoder: null, cleanup: noop,
    };
  }
  if (operation === OPERATIONS.TRIM) {
    const start = Number(params.startSec) || 0;
    const end = Number.isFinite(params.endSec) ? params.endSec : (meta.durationMs ?? 0) / 1000;
    return {
      args: buildTrimArgs(src, destinationPath, { startSec: start, endSec: end, format, quality: params.quality, encoder }),
      totalMs: Math.max(0, (end - start) * 1000), encoder, cleanup: noop,
    };
  }
  return {
    args: buildConvertArgs(src, destinationPath, { format, resolution: params.resolution, quality: params.quality, encoder }),
    totalMs: meta.durationMs ?? 0, encoder, cleanup: noop,
  };
}
