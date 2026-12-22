/**
 * Advanced settings section (SET-007): temporary-folder override, completion
 * notifications, and automatic-stop / scheduled-duration recording. The temp
 * folder is used when preparing a recording; auto-stop seconds drive the
 * recorder's scheduled stop on the next session.
 */
import { Row, SelectRow, CheckRow } from './rows.jsx';

const bool = (value) => value === 'true';

export default function AdvancedSettings({ settings, update }) {
  const pickTemp = async () => {
    const result = await window.shakil.settings.chooseSaveDir();
    if (result && !result.canceled && result.path) update('tempFolder', result.path);
  };

  return (
    <section className="setsection">
      <Row label="Temporary folder" hint="Leave as default unless you need a specific drive.">
        <span className="setrow__path">{settings.tempFolder || 'System default'}</span>
        <button className="btn" onClick={pickTemp}>Change…</button>
        {settings.tempFolder && (
          <button className="btn btn--ghost" onClick={() => update('tempFolder', '')}>Reset</button>
        )}
      </Row>
      <CheckRow label="Show a notification when a recording or export finishes"
        checked={bool(settings.notifications)} onChange={(c) => update('notifications', String(c))} />
      <SelectRow label="Automatically stop after" value={settings.autoStopSeconds}
        onChange={(v) => update('autoStopSeconds', v)}
        options={[['0', 'Off'], ['300', '5 minutes'], ['600', '10 minutes'], ['900', '15 minutes'], ['1800', '30 minutes'], ['3600', '1 hour']]} />
    </section>
  );
}
