/**
 * Shared helpers for the settings scenarios: open a settings section, change a
 * field as a user would, and make a short recording.
 */
import { readSetting } from '../../services/settingsService.js';
import { sleep, until, newestId, startRecording, savedAfter } from './driver.js';

export const openSection = async (app, section) => {
  await app.click('.navitem', 'Settings');
  await app.click('.settings__nav button', section);
  await sleep(1500);
};

const setField = (app, label, value) => app.js(`(() => {
  const el = [...document.querySelectorAll('.setrow')]
    .find((r) => r.textContent.includes(${JSON.stringify(label)})).querySelector('select, input');
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, ${JSON.stringify(value)});
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
})()`);

export const choose = async (app, label, key, value) => {
  await setField(app, label, value);
  await until(() => readSetting(key) === value, `${key} to persist`, 5000);
};

export async function record(app, seconds = 3) {
  const base = newestId();
  await startRecording(app);
  await sleep(seconds * 1000);
  await app.click('button', 'Stop');
  return savedAfter(base);
}
