/**
 * Hotkeys settings section (SET-005): the global stop and pause/resume
 * accelerators. Values use Electron accelerator syntax (e.g. Control+Shift+F9)
 * and are read when hotkeys register at the start of the next recording.
 */
import { TextRow } from './rows.jsx';

export default function HotkeysSettings({ settings, update }) {
  return (
    <section className="setsection">
      <p className="setsection__note">
        Use Electron accelerator syntax, for example Control+Shift+F9. Changes apply to the next recording.
      </p>
      <TextRow label="Stop recording" value={settings.hotkeyStop}
        onChange={(v) => update('hotkeyStop', v)} placeholder="Control+Shift+F9" />
      <TextRow label="Pause / resume" value={settings.hotkeyPause}
        onChange={(v) => update('hotkeyPause', v)} placeholder="Control+Shift+F10" />
    </section>
  );
}
