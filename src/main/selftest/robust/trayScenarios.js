/**
 * Tray integration scenarios: the Show entry restores the hidden window, and
 * Quit chosen during a recording saves it before the app exits. The menu
 * template is captured because native menus cannot be clicked.
 */
import { app as electronApp, Menu } from 'electron';
import { writeSetting } from '../../services/settingsService.js';
import { listRecordings } from '../../database/repositories/recordingsRepo.js';
import { sleep, until, openRecorder, startRecording, newestId } from './driver.js';

async function hideToTray(app) {
  let menu = null;
  const build = Menu.buildFromTemplate.bind(Menu);
  Menu.buildFromTemplate = (template) => {
    menu = template;
    return build(template);
  };
  writeSetting('minimizeToTray', 'true');
  app.window.minimize();
  await until(() => menu && !app.window.isVisible(), 'window hidden to tray', 10000);
  return (label) => menu.find((item) => item.label?.startsWith(label)).click();
}

export async function trayShow(app) {
  const choose = await hideToTray(app);
  choose('Show');
  await until(() => app.window.isVisible(), 'window shown again', 10000);
  return 'Show restored the hidden window';
}

export async function trayQuit(app) {
  await openRecorder(app);
  const base = newestId();
  await startRecording(app);
  await sleep(3000);
  const choose = await hideToTray(app);
  let reported = false;
  electronApp.once('will-quit', () => {
    const saved = listRecordings().find((r) => r.id > base);
    reported = true;
    console.log(saved
      ? `SELFTEST PASS trayQuit: saved ${saved.durationMs}ms before quitting`
      : 'SELFTEST FAIL trayQuit: quit without saving the recording');
  });
  app.keeper.destroy();
  choose('Quit');
  await sleep(60000);
  throw new Error(reported ? 'app did not exit' : 'Quit did not close the app');
}
