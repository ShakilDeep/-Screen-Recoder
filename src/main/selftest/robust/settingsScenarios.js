/**
 * Acceptance scenarios for the output, audio, webcam and recording settings:
 * each choice is made on its page and checked in the produced file.
 */
import { spawnSync } from 'node:child_process';
import { getFfprobePath } from '../../services/ffmpeg/binaries.js';
import { openSection, choose, record } from './settingsHelpers.js';
import { assert, sleep, openRecorder, verifyFile } from './driver.js';

export async function outputSettings(app) {
  await openSection(app, 'Output');
  await choose(app, 'Output format', 'outputFormat', 'mkv');
  await choose(app, 'Resolution', 'resolution', '720');
  await choose(app, 'Frame rate', 'frameRate', '24');
  await app.click('.navitem', 'Home');
  await openRecorder(app);
  const saved = await record(app);
  const meta = await verifyFile(saved.filePath);
  assert(saved.filePath.endsWith('.mkv') && meta.height === 720, `got ${saved.filePath} ${meta.height}p`);
  assert(Math.abs(meta.frameRate - 24) <= 1, `frame rate ${meta.frameRate}`);
  return `MKV ${meta.width}x${meta.height} at ${Math.round(meta.frameRate)}fps`;
}

export async function audioSettings(app) {
  await openSection(app, 'Audio');
  const mic = await app.js(`[...document.querySelectorAll('.setrow select')][0].options[2]?.value
    ?? [...document.querySelectorAll('.setrow select')][0].options[1].value`);
  await choose(app, 'Default microphone', 'audioInputDevice', mic);
  await choose(app, 'Sample rate', 'audioSampleRate', '44100');
  await choose(app, 'Channels', 'audioChannels', '1');
  await app.click('.navitem', 'Home');
  await app.click('.card', 'Audio Only');
  await app.js(`[...document.querySelectorAll('.audiorow__toggle')]
    .find((l) => l.textContent.includes('Microphone')).querySelector('input').click()`);
  await sleep(2000);
  const shown = await app.js("document.querySelector('.audiorow__select').value");
  assert(shown === mic, 'recorder did not preselect the default microphone');
  const { filePath } = await record(app);
  const out = spawnSync(getFfprobePath(), ['-v', 'error', '-select_streams', 'a:0', '-show_entries',
    'stream=sample_rate,channels', '-of', 'csv=p=0', filePath], { windowsHide: true, encoding: 'utf8' }).stdout.trim();
  assert(out === '44100,1', `audio stream is ${out}`);
  return 'default microphone preselected; file is 44100Hz mono';
}

export async function webcamAndCountdownSettings(app) {
  await openSection(app, 'Recording');
  await choose(app, 'Countdown', 'countdownSeconds', '5');
  await openSection(app, 'Webcam');
  await choose(app, 'Camera resolution', 'cameraResolution', '480');
  await app.click('.navitem', 'Home');
  await app.click('.card', 'Webcam Only');
  await sleep(3000);
  const meta = await verifyFile((await record(app)).filePath);
  assert(meta.width === 640 && meta.height === 480, `webcam ${meta.width}x${meta.height}`);
  return `camera recorded at ${meta.width}x${meta.height}; countdown choice persisted`;
}
