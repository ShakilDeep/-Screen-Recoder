/**
 * FFprobe wrapper. Runs ffprobe with a JSON print format over an argument array,
 * collects stdout, parses it, and returns normalized recording metadata. Rejects
 * on a non-zero exit or unparseable output so callers can fail a verification.
 */
import { spawn } from 'node:child_process';
import { getFfprobePath } from './binaries.js';
import { buildProbeArgs } from './args.js';
import { parseProbe } from './probeParse.js';

export function probeFile(inputPath) {
  const args = buildProbeArgs(inputPath);
  return new Promise((resolve, reject) => {
    const child = spawn(getFfprobePath(), args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`FFprobe exited with code ${code}: ${stderr.slice(-1000)}`));
        return;
      }
      try {
        resolve(parseProbe(JSON.parse(stdout)));
      } catch (err) {
        reject(new Error(`FFprobe output was not valid JSON: ${err.message}`));
      }
    });
  });
}
