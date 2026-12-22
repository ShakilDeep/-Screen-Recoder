/**
 * Safe FFmpeg process runner. Spawns the binary with an argument array (never a
 * shell string), streams and buffers stderr for diagnostics, resolves on a zero
 * exit and rejects otherwise, and exposes a tracked child so capture/stop/quit
 * paths can terminate it cleanly.
 */
import { spawn } from 'node:child_process';
import { getFfmpegPath } from './binaries.js';

const active = new Set();

export function runFfmpeg(args, { onStderr, onStdout } = {}) {
  const child = spawn(getFfmpegPath(), args, { windowsHide: true });
  active.add(child);
  let stderr = '';

  child.stderr.on('data', (data) => {
    const text = data.toString();
    stderr += text;
    if (stderr.length > 65536) stderr = stderr.slice(-65536);
    onStderr?.(text);
  });

  if (onStdout) child.stdout.on('data', (data) => onStdout(data.toString()));

  const promise = new Promise((resolve, reject) => {
    child.on('error', (err) => reject(err));
    child.on('close', (code) => {
      active.delete(child);
      if (code === 0) resolve({ code, stderr });
      else reject(new Error(`FFmpeg exited with code ${code}: ${stderr.slice(-2000)}`));
    });
  });

  return { child, promise };
}

export function killChild(child) {
  if (child && !child.killed) {
    child.kill('SIGKILL');
  }
}

export function killAllFfmpeg() {
  for (const child of active) {
    killChild(child);
  }
  active.clear();
}
