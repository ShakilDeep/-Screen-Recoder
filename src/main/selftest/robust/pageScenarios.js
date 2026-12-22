/**
 * Acceptance scenarios for screenshot modes, the settings pages, About and the
 * tray, driven through the real UI. The user's clipboard text is restored.
 */
import { BrowserWindow, clipboard, nativeImage } from 'electron';
import { existsSync, readFileSync } from 'node:fs';
import { listScreenshots } from '../../database/repositories/screenshotsRepo.js';
import { readSetting } from '../../services/settingsService.js';
import { assert, sleep, until } from './driver.js';

const select = (app, label, value) => app.js(`(() => {
  const row = [...document.querySelectorAll('.setrow, .shotbar__format')]
    .find((r) => r.textContent.includes(${JSON.stringify(label)}));
  const el = row.querySelector('select');
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, ${JSON.stringify(value)});
  el.dispatchEvent(new Event('change', { bubbles: true }));
})()`);

async function shoot(app, chip, choose = true) {
  const before = listScreenshots().length;
  if (choose) await app.click('.chip', chip);
  await sleep(1500);
  await app.click('button', 'Capture');
  await until(() => listScreenshots().length === before + 1, `${chip} screenshot`, 20000);
  const [shot] = listScreenshots();
  assert(existsSync(shot.filePath), 'screenshot file missing');
  return shot;
}

export async function screenshotModes(app) {
  await app.click('.card', 'Screenshot');
  await select(app, 'Format', 'jpg');
  const monitor = await shoot(app, 'Monitor');
  assert(readFileSync(monitor.filePath)[0] === 0xff, 'not a JPEG');
  await app.click('.chip', 'Window');
  await until(() => app.js("Boolean(document.querySelector('.srccard'))"), 'windows');
  await app.js("document.querySelector('.srccard').click()");
  const win = await shoot(app, 'Window');
  await app.click('.chip', 'Region');
  await app.click('button', 'Select Region');
  await sleep(1500);
  await app.js('window.shakil.capture.reportRegion({ x: 10, y: 10, width: 300, height: 200 })');
  await sleep(800);
  const region = await shoot(app, 'Region', false);
  assert(region.width === 300 && region.height === 200, `region was ${region.width}x${region.height}`);
  const saved = await clipboard.readText();
  clipboard.clear();
  await app.click('.chip', 'Full');
  await app.click('button', 'Copy to clipboard');
  const png = await until(async () => (await clipboard.read()).find((i) => i.types.includes('image/png')), 'clipboard image');
  const size = nativeImage.createFromBuffer(Buffer.from(await (await png.getType('image/png')).arrayBuffer())).getSize();
  await clipboard.writeText(saved);
  assert(size.width >= 1920, `clipboard image is ${size.width}x${size.height}`);
  return `monitor JPG, window ${win.width}x${win.height}, region 300x200, clipboard ${size.width}x${size.height}`;
}

export async function settingsAndAbout(app) {
  await app.click('.navitem', 'Settings');
  await until(() => app.js("Boolean(document.querySelector('.setrow'))"), 'settings');
  await select(app, 'Theme', 'dark');
  await select(app, 'Interface scaling', '125');
  await until(() => readSetting('theme') === 'dark' && readSetting('interfaceScale') === '125', 'persisted');
  app.window.webContents.reload();
  await sleep(2500);
  const applied = await app.js("[document.documentElement.dataset.theme, document.documentElement.style.zoom].join()");
  assert(applied.startsWith('dark,1.25') || applied === 'dark,125%', `after reload: ${applied}`);
  await app.click('.navitem', 'Settings');
  await app.click('button', 'Reset to Default');
  await until(() => readSetting('interfaceScale') !== '125', 'reset');
  await app.click('.navitem', 'About');
  await sleep(1000);
  assert(await app.js("document.body.innerText.includes('1.0.0')"), 'About lacks the version');
  return `theme and scaling persisted across reload (${applied}), reset restored defaults, About shows version`;
}

export async function minimizeToTray(app) {
  await app.click('.navitem', 'Settings');
  await until(() => app.js("Boolean(document.querySelector('.setrow'))"), 'settings');
  await app.js(`[...document.querySelectorAll('.setrow')].find((r) => r.textContent.includes('system tray'))
    .querySelector('input').click()`);
  await until(() => readSetting('minimizeToTray') === 'true', 'persisted');
  app.window.minimize();
  await until(() => !app.window.isVisible(), 'window hidden to tray', 10000);
  app.window.show();
  app.window.restore();
  return 'minimizing hid the window to the tray';
}

export async function windowShotSize(app) {
  const target = new BrowserWindow({ width: 600, height: 400, title: 'ShakilTarget' });
  await target.loadURL('data:text/html,<title>ShakilTarget</title><h1>target</h1>');
  await sleep(1000);
  await app.click('.card', 'Screenshot');
  await app.click('.chip', 'Window');
  await app.click('.srccard', 'ShakilTarget');
  const before = listScreenshots().length;
  await app.click('button', 'Capture');
  await until(() => listScreenshots().length === before + 1, 'window screenshot', 20000);
  const [shot] = listScreenshots();
  const [width, height] = target.getSize();
  target.destroy();
  assert(shot.width <= width + 20 && shot.height <= height + 20, `${width}x${height} window saved as ${shot.width}x${shot.height}`);
  return `${width}x${height} window saved as ${shot.width}x${shot.height}`;
}
