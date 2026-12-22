/**
 * Audio settings section (SET-003): default microphone (from the real
 * enumerated device list), sample rate, channels and bitrate. Device lists come
 * straight from the main process — never fabricated — with a system-default
 * option. These become defaults for the next recording.
 */
import { useEffect, useState } from 'react';
import { SelectRow } from './rows.jsx';

const DEFAULT_OPTION = ['', 'System default'];

export default function AudioSettings({ settings, update }) {
  const [devices, setDevices] = useState({ inputs: [] });

  useEffect(() => {
    window.shakil.audio.listDevices().then(setDevices).catch(() => {});
  }, []);

  const deviceOptions = (list) => [DEFAULT_OPTION, ...list.map((d) => [d.deviceId, d.label || 'Device'])];

  return (
    <section className="setsection">
      <SelectRow label="Default microphone" value={settings.audioInputDevice}
        onChange={(v) => update('audioInputDevice', v)} options={deviceOptions(devices.inputs)} />
      <SelectRow label="Sample rate" value={settings.audioSampleRate}
        onChange={(v) => update('audioSampleRate', v)} options={[['48000', '48 kHz'], ['44100', '44.1 kHz']]} />
      <SelectRow label="Channels" value={settings.audioChannels}
        onChange={(v) => update('audioChannels', v)} options={[['2', 'Stereo'], ['1', 'Mono']]} />
      <SelectRow label="Audio bitrate" value={settings.audioBitrate} onChange={(v) => update('audioBitrate', v)}
        options={[['96000', '96 kbps'], ['128000', '128 kbps'], ['160000', '160 kbps'], ['192000', '192 kbps'], ['256000', '256 kbps']]} />
    </section>
  );
}
