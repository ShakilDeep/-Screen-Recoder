/**
 * Output settings section (SET-006/015/016/017): default save path, container
 * format, resolution, frame rate, quality, video encoder (only encoders the
 * FFmpeg build actually offers, plus Automatic) and hardware acceleration. These
 * drive the next recording's finalize step.
 */
import { Row, SelectRow, CheckRow } from './rows.jsx';
import { toOptions } from '../../features/tools/toolsUtil.js';
import { VIDEO_FORMATS, RESOLUTIONS, QUALITIES, VIDEO_ENCODERS } from '../../../../shared/constants/processing.js';

const bool = (value) => value === 'true';

export default function OutputSettings({ settings, update, encoders }) {
  const pickFolder = async () => {
    const result = await window.shakil.settings.chooseSaveDir();
    if (result && !result.canceled && result.path) update('savePath', result.path);
  };
  const encoderOptions = [['auto', 'Automatic'], ...encoders.map((id) => [id, VIDEO_ENCODERS[id]?.label ?? id])];

  return (
    <section className="setsection">
      <Row label="Default save path">
        <span className="setrow__path">{settings.savePath || '—'}</span>
        <button className="btn" onClick={pickFolder}>Change…</button>
      </Row>
      <SelectRow label="Output format" value={settings.outputFormat}
        onChange={(v) => update('outputFormat', v)} options={toOptions(VIDEO_FORMATS)} />
      <SelectRow label="Resolution" value={settings.resolution}
        onChange={(v) => update('resolution', v)} options={toOptions(RESOLUTIONS)} />
      <SelectRow label="Frame rate" value={settings.frameRate} onChange={(v) => update('frameRate', v)}
        options={[['24', '24 fps'], ['30', '30 fps'], ['60', '60 fps']]} />
      <SelectRow label="Quality" value={settings.videoQuality}
        onChange={(v) => update('videoQuality', v)} options={toOptions(QUALITIES)} />
      <SelectRow label="Video encoder" value={settings.videoEncoder}
        onChange={(v) => update('videoEncoder', v)} options={encoderOptions} />
      <CheckRow label="Use hardware acceleration when available" checked={bool(settings.hardwareAcceleration)}
        onChange={(c) => update('hardwareAcceleration', String(c))} />
    </section>
  );
}
