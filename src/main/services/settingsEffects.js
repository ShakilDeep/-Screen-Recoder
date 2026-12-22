/**
 * Applies the operating-system side effects of settings that reach beyond the
 * database. Currently the launch-at-startup preference maps to Electron's login
 * item (a no-op on platforms without one). Kept separate so the settings
 * service stays a thin data bridge.
 */
import { app } from 'electron';

export function applySettingEffect(key, value) {
  if (key === 'launchAtStartup') {
    app.setLoginItemSettings({ openAtLogin: value === 'true' });
  }
}

export function applyAllSettingEffects(settings) {
  applySettingEffect('launchAtStartup', settings.launchAtStartup);
}
