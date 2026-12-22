/**
 * Pure argument builders for the native WASAPI loopback helper, so the helper
 * process is always invoked with a validated argument array (never a shell
 * string). One builder lists render endpoints; the other captures loopback from
 * a chosen endpoint to a WAV for a bounded number of seconds.
 */
import { assertSafePath } from '../ffmpeg/args.js';

export function buildListArgs() {
  return ['--list'];
}

export function buildCaptureArgs(deviceId, seconds, outPath) {
  if (typeof deviceId !== 'string' || deviceId.length === 0) {
    throw new Error('WASAPI capture: deviceId must be a non-empty string');
  }
  if (deviceId.includes('\0')) {
    throw new Error('WASAPI capture: deviceId contains a null byte');
  }
  const secs = Number(seconds);
  if (!Number.isFinite(secs) || secs <= 0 || secs > 86400) {
    throw new Error('WASAPI capture: seconds out of range');
  }
  assertSafePath(outPath, 'output');
  return [deviceId, String(secs), outPath];
}
