/**
 * Recording settings section (SET-002): countdown duration, used as the default for the next recording
 * through the shared options builder.
 */
import { SelectRow } from './rows.jsx';

export default function RecordingSettings({ settings, update }) {
  return (
    <section className="setsection">
      <SelectRow label="Countdown before recording" value={settings.countdownSeconds}
        onChange={(v) => update('countdownSeconds', v)}
        options={[['0', 'Off'], ['3', '3 seconds'], ['5', '5 seconds'], ['10', '10 seconds']]} />
    </section>
  );
}
