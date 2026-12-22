/**
 * Settings page (spec §9, Milestone 6). A left sub-navigation selects one of the
 * mockup's sections — General, Recording, Audio, Webcam, Hotkeys, Output,
 * Advanced — each reading and writing real persisted settings through the store.
 * A Reset to Default action restores every key and re-applies live effects.
 */
import { useEffect, useState } from 'react';
import { useSettingsStore } from '../store/settingsStore.js';
import { useUiStore } from '../store/uiStore.js';
import { applyInterfaceScale } from '../features/ui/display.js';
import GeneralSettings from '../components/settings/GeneralSettings.jsx';
import RecordingSettings from '../components/settings/RecordingSettings.jsx';
import AudioSettings from '../components/settings/AudioSettings.jsx';
import WebcamSettings from '../components/settings/WebcamSettings.jsx';
import HotkeysSettings from '../components/settings/HotkeysSettings.jsx';
import OutputSettings from '../components/settings/OutputSettings.jsx';
import AdvancedSettings from '../components/settings/AdvancedSettings.jsx';

const SECTIONS = [
  ['general', 'General', GeneralSettings],
  ['recording', 'Recording', RecordingSettings],
  ['audio', 'Audio', AudioSettings],
  ['webcam', 'Webcam', WebcamSettings],
  ['hotkeys', 'Hotkeys', HotkeysSettings],
  ['output', 'Output', OutputSettings],
  ['advanced', 'Advanced', AdvancedSettings],
];

export default function SettingsPage() {
  const { settings, encoders, load, update, reset } = useSettingsStore();
  const setTheme = useUiStore((s) => s.setTheme);
  const [active, setActive] = useState('general');

  useEffect(() => {
    load();
  }, [load]);

  if (!settings) return <div className="settings">Loading settings…</div>;
  const Section = SECTIONS.find(([id]) => id === active)[2];

  const onReset = async () => {
    const next = await reset();
    setTheme(next.theme);
    applyInterfaceScale(next.interfaceScale);
  };

  return (
    <div className="settings">
      <h2>Settings</h2>
      <div className="settings__layout">
        <nav className="settings__nav">
          {SECTIONS.map(([id, label]) => (
            <button key={id} className={active === id ? 'is-active' : ''} onClick={() => setActive(id)}>{label}</button>
          ))}
        </nav>
        <div className="settings__body">
          <Section settings={settings} update={update} encoders={encoders} />
          <div className="settings__footer">
            <button className="btn btn--ghost" onClick={onReset}>Reset to Default</button>
          </div>
        </div>
      </div>
    </div>
  );
}
