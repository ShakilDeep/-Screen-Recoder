/**
 * Acceptance scenarios for hotkeys, chosen folders, open-folder and launch at
 * startup. Native dialogs and Explorer are stubbed; login items are restored.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { app as electronApp, dialog, globalShortcut, shell } from 'electron';
import { readSetting } from '../../services/settingsService.js';
import { getStatus } from '../../services/recording/manager.js';
import { listScreenshots } from '../../database/repositories/screenshotsRepo.js';
import { openSection, choose } from './settingsHelpers.js';
import {
  assert, sleep, until, openRecorder, startRecording, newestId, savedAfter, verifyFile,
} from './driver.js';

const pressCtrlShift = (key) => new Promise((resolve) => {
  spawn('powershell.exe', ['-NoProfile', '-Command',
    `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^+{${key}}')`],
  { windowsHide: true }).on('close', resolve);
});

export async function hotkeys(app) {
  await openSection(app, 'Hotkeys');
  await choose(app, 'Stop recording', 'hotkeyStop', 'Control+Shift+F7');
  await choose(app, 'Pause / resume', 'hotkeyPause', 'Control+Shift+F8');
  await app.click('.navitem', 'Home');
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  assert(globalShortcut.isRegistered('Control+Shift+F7') && globalShortcut.isRegistered('Control+Shift+F8'), 'not registered');
  await sleep(1500);
  await pressCtrlShift('F8');
  await until(() => getStatus().state === 'paused', 'pause by hotkey', 10000);
  await pressCtrlShift('F8');
  await until(() => getStatus().state === 'recording', 'resume by hotkey', 10000);
  await sleep(1000);
  await pressCtrlShift('F7');
  await verifyFile((await savedAfter(base)).filePath);
  assert(!globalShortcut.isRegistered('Control+Shift+F7'), 'hotkey left registered');
  return 'custom hotkeys paused, resumed and stopped, then released';
}

export async function foldersAndReveal(app) {
  const temp = join(electronApp.getPath('userData'), 'chosen-temp');
  const shots = join(electronApp.getPath('userData'), 'chosen-shots');
  mkdirSync(temp, { recursive: true });
  const pick = (folder) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [folder] }); };
  await openSection(app, 'Advanced');
  pick(temp);
  await app.click('.setrow button', 'Change');
  await until(() => readSetting('tempFolder') === temp, 'temp folder');
  await app.click('.navitem', 'Home');
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(2500);
  assert(readdirSync(join(temp, 'shakil-screen-recoder')).some((n) => n.endsWith('.webm')), 'temp folder unused');
  await app.click('button', 'Stop');
  const saved = await savedAfter(base);
  await app.click('.navitem', 'Home');
  await app.click('.card', 'Screenshot');
  pick(shots);
  const before = listScreenshots().length;
  await app.click('button', 'Change folder');
  await sleep(800);
  await app.click('button', 'Capture');
  await until(() => listScreenshots().length === before + 1, 'screenshot');
  assert(listScreenshots()[0].filePath.startsWith(shots), 'chosen folder ignored');
  const revealed = [];
  shell.showItemInFolder = (path) => revealed.push(path);
  await app.click('.navitem', 'Library');
  await app.click('.libitem', saved.fileName);
  await app.js(`[...document.querySelectorAll('.libitem')].find((l) => l.textContent.includes(
    ${JSON.stringify(saved.fileName)})).querySelectorAll('.libitem__actions button')[1].click()`);
  await until(() => revealed.includes(saved.filePath), 'reveal request');
  return 'temp and screenshot folders honored; open-folder asked Windows for the right file';
}

export async function launchAtStartup(app) {
  const original = electronApp.getLoginItemSettings().openAtLogin;
  try {
    await openSection(app, 'General');
    const toggle = () => app.js(`[...document.querySelectorAll('.setrow')]
      .find((r) => r.textContent.includes('startup')).querySelector('input').click()`);
    await toggle();
    await until(() => electronApp.getLoginItemSettings().openAtLogin, 'login item added', 5000);
    await toggle();
    await until(() => !electronApp.getLoginItemSettings().openAtLogin, 'login item removed', 5000);
  } finally {
    electronApp.setLoginItemSettings({ openAtLogin: original });
  }
  return 'login item added then removed';
}
