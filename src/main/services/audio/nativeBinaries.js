/**
 * Resolves the native WASAPI loopback helper executable. Mirrors the FFmpeg
 * resolver: a SHAKIL_WASAPI env override wins, else resources/native in dev or
 * process.resourcesPath/native when packaged. The helper is optional — absence
 * just means the Chromium loopback path is used instead.
 */
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { app } from 'electron';

const EXE = process.platform === 'win32' ? '.exe' : '';

function candidatePath() {
  const override = process.env.SHAKIL_WASAPI;
  if (override && override.length > 0) return override;
  const base = app.isPackaged
    ? join(process.resourcesPath, 'native')
    : join(app.getAppPath(), 'resources', 'native');
  return join(base, `wasapi_loopback${EXE}`);
}

export function getWasapiHelperPath() {
  const path = candidatePath();
  if (!existsSync(path)) {
    throw new Error(`WASAPI helper not found at ${path} (build src/native/audio or set SHAKIL_WASAPI).`);
  }
  return path;
}

export function wasapiAvailable() {
  try {
    return existsSync(candidatePath());
  } catch {
    return false;
  }
}
