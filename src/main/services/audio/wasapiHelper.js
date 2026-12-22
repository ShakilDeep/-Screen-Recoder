/**
 * Main-process wrapper around the native WASAPI loopback helper process. Spawns
 * it with validated argument arrays (never a shell string), parses its JSON
 * output, and terminates it cleanly. Provides render-endpoint enumeration and
 * per-endpoint loopback capture — the per-output capability Chromium lacks.
 */
import { spawn } from 'node:child_process';
import { getWasapiHelperPath, wasapiAvailable } from './nativeBinaries.js';
import { buildListArgs, buildCaptureArgs } from './wasapiArgs.js';

export { wasapiAvailable };

function run(args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(getWasapiHelperPath(), args, { windowsHide: true });
    let out = '';
    let err = '';
    const timer = setTimeout(() => child.kill(), timeoutMs);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', reject);
    child.on('close', (code) => {
      clearTimeout(timer);
      code === 0 ? resolve(out.trim()) : reject(new Error(err.trim() || `helper exited ${code}`));
    });
  });
}

export async function listRenderEndpoints() {
  if (!wasapiAvailable()) return [];
  try {
    const json = await run(buildListArgs(), 10000);
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function captureLoopback(deviceId, seconds, outPath) {
  const json = await run(buildCaptureArgs(deviceId, seconds, outPath), (seconds + 10) * 1000);
  return JSON.parse(json);
}
