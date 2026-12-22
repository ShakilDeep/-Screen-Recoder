/**
 * Optional desktop notifications for finished work (recordings and exports).
 * Honors the user's notifications setting (offline, local only) and silently
 * does nothing when disabled or unsupported, so a completion never fails because
 * a notification could not be shown.
 */
import { Notification } from 'electron';
import { readSetting } from './settingsService.js';

export function notify(title, body) {
  try {
    if (readSetting('notifications') === 'false') return;
    if (!Notification.isSupported()) return;
    new Notification({ title, body: String(body ?? '') }).show();
  } catch {
    /* best effort */
  }
}
