/**
 * Robustness scenarios for capture quality over time: region capture must keep
 * updating while the window is minimized, and a long session must keep memory
 * bounded. Memory and CPU are sampled from Electron's process metrics.
 */
import { app as electronApp, BrowserWindow, screen } from 'electron';
import { getFfmpegPath } from '../../services/ffmpeg/binaries.js';
import { spawnSync } from 'node:child_process';
import {
  assert, sleep, until, openRecorder, startRecording, newestId, savedAfter, verifyFile,
} from './driver.js';

function brightness(path, seconds) {
  const out = spawnSync(getFfmpegPath(), ['-v', 'error', '-ss', String(seconds), '-i', path,
    '-frames:v', '1', '-vf', 'scale=1:1,format=gray', '-f', 'rawvideo', '-'], { windowsHide: true });
  return out.stdout[0];
}

async function rampWindow() {
  const { bounds } = screen.getPrimaryDisplay();
  const window = new BrowserWindow({ x: bounds.x, y: bounds.y, width: 700, height: 450, frame: false, alwaysOnTop: true });
  const page = '<body style="margin:0"><script>const t=Date.now();setInterval(()=>{'
    + 'const v=Math.min(255,(Date.now()-t)/40)|0;document.body.style.background=`rgb(${v},${v},${v})`},100)</script>';
  await window.loadURL(`data:text/html,${encodeURIComponent(page)}`);
  return window;
}

export async function minimizedRegion(app) {
  await openRecorder(app);
  await app.click('button', 'Select Region');
  await sleep(1500);
  await app.js('window.shakil.capture.reportRegion({ x: 20, y: 20, width: 320, height: 240 })');
  await sleep(500);
  const ramp = await rampWindow();
  const base = newestId();
  await startRecording(app);
  app.window.minimize();
  await sleep(7000);
  app.window.restore();
  await app.click('button', 'Stop');
  const record = await savedAfter(base);
  ramp.destroy();
  await verifyFile(record.filePath);
  const early = brightness(record.filePath, 1.5);
  const late = brightness(record.filePath, 5.5);
  assert(late - early > 40, `frames froze while minimized (brightness ${early} -> ${late})`);
  return `region kept updating while minimized (brightness ${early} -> ${late})`;
}

function sample() {
  const metrics = electronApp.getAppMetrics();
  const memory = metrics.reduce((sum, m) => sum + m.memory.workingSetSize, 0) / 1024;
  const cpu = metrics.reduce((sum, m) => sum + m.cpu.percentCPUUsage, 0);
  return { memory: Math.round(memory), cpu: Math.round(cpu) };
}

export async function longRecording(app) {
  const seconds = Number(process.env.SHAKIL_SELFTEST_SECONDS) || 600;
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  const samples = [];
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    await sleep(30000);
    samples.push(sample());
    console.log(`SELFTEST-SAMPLE ${JSON.stringify(samples.at(-1))}`);
  }
  await app.click('button', 'Stop');
  const record = await until(() => newestId() > base, 'finalize', seconds * 2000)
    .then(() => savedAfter(base));
  const meta = await verifyFile(record.filePath);
  const early = samples[1]?.memory ?? samples[0].memory;
  const late = samples.at(-1).memory;
  assert(meta.durationMs > seconds * 950, `short file: ${meta.durationMs}ms`);
  assert(late < early * 1.5, `memory grew ${early}MB -> ${late}MB`);
  const cpu = Math.round(samples.reduce((s, x) => s + x.cpu, 0) / samples.length);
  return `${meta.durationMs}ms, ${Math.round(meta.fileSizeBytes / 1e6)}MB; memory ${early} -> ${late}MB; mean CPU ${cpu}%`;
}
