/**
 * Audio quality and format controls. Exposes the real sample rate, channel
 * layout, bitrate (quality) and — for audio-only recording — the output
 * container, all backed by the audio store and threaded into the FFmpeg finalize
 * arguments. No control is decorative: each value changes the produced file.
 */
import { useAudioStore } from '../../store/audioStore.js';

const SAMPLE_RATES = [48000, 44100];
const CHANNELS = [
  { value: 2, label: 'Stereo' },
  { value: 1, label: 'Mono' },
];
const BITRATES = [96000, 128000, 160000, 192000, 256000];
const FORMATS = [
  { value: 'm4a', label: 'M4A (AAC)' },
  { value: 'webm', label: 'WebM (Opus)' },
];

export default function AudioFormatOptions({ showContainer = false }) {
  const s = useAudioStore();
  return (
    <section className="audiofmt">
      <h4>Quality</h4>
      <div className="audiofmt__grid">
        <label>Sample rate
          <select value={s.sampleRate} onChange={(e) => s.setSampleRate(Number(e.target.value))}>
            {SAMPLE_RATES.map((r) => <option key={r} value={r}>{r / 1000} kHz</option>)}
          </select>
        </label>
        <label>Channels
          <select value={s.channels} onChange={(e) => s.setChannels(Number(e.target.value))}>
            {CHANNELS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <label>Bitrate
          <select value={s.bitrate} onChange={(e) => s.setBitrate(Number(e.target.value))}>
            {BITRATES.map((b) => <option key={b} value={b}>{b / 1000} kbps</option>)}
          </select>
        </label>
        {showContainer && (
          <label>Format
            <select value={s.audioFormat} onChange={(e) => s.setAudioFormat(e.target.value)}>
              {FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </label>
        )}
      </div>
    </section>
  );
}
