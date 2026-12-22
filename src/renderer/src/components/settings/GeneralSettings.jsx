/**
 * General settings section (SET-001): language, theme (applied live), interface
 * scaling (applied live), launch-at-startup, minimize-to-tray and show-countdown,
 * plus a read-only Application
 * Information block, matching the mockup's General page.
 */
import { useEffect, useState } from 'react';
import { useUiStore } from '../../store/uiStore.js';
import { applyInterfaceScale } from '../../features/ui/display.js';
import { SelectRow, CheckRow } from './rows.jsx';

const bool = (value) => value === 'true';

function AppInfo() {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    window.shakil?.getAppInfo().then(setInfo).catch(() => {});
  }, []);
  return (
    <div className="setinfo">
      <h4>Application Information</h4>
      <p>{info?.name ?? 'Shakil Screen Recoder'} · Version {info?.version ?? '1.0.0'}</p>
      <p>Offline build — no login, cloud or telemetry.</p>
    </div>
  );
}

export default function GeneralSettings({ settings, update }) {
  const setTheme = useUiStore((s) => s.setTheme);
  const onTheme = async (value) => { await update('theme', value); setTheme(value); };
  const onScale = async (value) => { await update('interfaceScale', value); applyInterfaceScale(value); };
  return (
    <section className="setsection">
      <SelectRow label="Language" value={settings.language} onChange={(v) => update('language', v)} options={[['en', 'English']]} />
      <SelectRow label="Theme" value={settings.theme} onChange={onTheme} options={[['light', 'Light'], ['dark', 'Dark']]} />
      <SelectRow label="Interface scaling" value={settings.interfaceScale} onChange={onScale}
        options={[['100', '100%'], ['110', '110%'], ['125', '125%'], ['150', '150%']]} />
      <CheckRow label="Launch at Windows startup" checked={bool(settings.launchAtStartup)}
        onChange={(c) => update('launchAtStartup', String(c))} />
      <CheckRow label="Minimize to system tray" hint="Minimizing hides the window to the tray."
        checked={bool(settings.minimizeToTray)} onChange={(c) => update('minimizeToTray', String(c))} />
      <CheckRow label="Show countdown before recording" checked={bool(settings.showCountdown)}
        onChange={(c) => update('showCountdown', String(c))} />
      <AppInfo />
    </section>
  );
}
