/**
 * Runtime security checks against the real main window: renderer isolation,
 * sandboxed preload, content security policy, navigation restriction and
 * window-open denial.
 */
import { BrowserWindow } from 'electron';
import { assert, sleep } from './driver.js';

export async function security(app) {
  const prefs = app.window.webContents.getLastWebPreferences();
  assert(prefs.contextIsolation && prefs.sandbox && !prefs.nodeIntegration, 'unsafe web preferences');
  assert(await app.js("['require','process','ipcRenderer','module'].every((k) => typeof window[k] === 'undefined')"), 'node leaked');
  assert(await app.js('Object.isFrozen(window.shakil)'), 'bridge not frozen');
  assert(await app.js("(() => { try { eval('1'); return false; } catch { return true; } })()"), 'eval allowed');
  assert(await app.js("fetch('https://example.com').then(() => false, () => true)"), 'remote fetch allowed');
  assert(await app.js(`new Promise((r) => { const s = document.createElement('script');
    s.src = 'https://example.com/x.js'; s.onload = () => r(false); s.onerror = () => r(true);
    document.head.appendChild(s); })`), 'remote script allowed');
  const home = app.window.webContents.getURL();
  await app.js("location.href = 'https://example.com'");
  await app.js("location.href = 'file:///C:/Windows/win.ini'").catch(() => {});
  await sleep(1000);
  assert(app.window.webContents.getURL() === home, 'navigation escaped the app');
  const count = BrowserWindow.getAllWindows().length;
  await app.js("window.open('file:///C:/Windows/win.ini')");
  await sleep(500);
  assert(BrowserWindow.getAllWindows().length === count, 'window.open created a window');
  assert(await app.js("window.shakil.settings.set('nope', 'x').then(() => false, () => true)"), 'invalid IPC accepted');
  return 'isolation, sandbox, CSP, navigation, window-open and IPC validation enforced';
}

export async function everyPage(app) {
  const visit = async (selector, label) => {
    await app.click(selector, label);
    await sleep(1500);
    const text = await app.js("document.querySelector('#root').innerText");
    assert(text.includes('Home') && text.length > 100, `page "${label}" is blank`);
  };
  const labels = (selector) => app.js(
    `[...document.querySelectorAll('${selector}')].map((e) => e.textContent.trim())`);
  await sleep(1000);
  const nav = await labels('.navitem');
  const cards = await labels('.card__title');
  for (const label of nav) await visit('.navitem', label);
  for (const label of cards) {
    await visit('.navitem', 'Home');
    await visit('.card', label);
  }
  return `rendered ${nav.length} nav pages and ${cards.length} home cards`;
}
