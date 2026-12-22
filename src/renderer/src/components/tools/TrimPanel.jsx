/**
 * Trim tool (PROC-001): exports a time range of a video via a real FFmpeg job.
 * Picks a source, probes its duration to prefill the end time, accepts start and
 * end as seconds or MM:SS / HH:MM:SS, then enqueues the trim. Source untouched.
 */
import { useState } from 'react';
import { useExportStore } from '../../store/exportStore.js';
import SourcePicker from './SourcePicker.jsx';
import OptionSelect from './OptionSelect.jsx';
import { OPERATIONS, VIDEO_FORMATS, QUALITIES } from '../../../../shared/constants/processing.js';
import { parseTimecode, formatTimecode, suggestOutputName, toOptions } from '../../features/tools/toolsUtil.js';

export default function TrimPanel() {
  const start = useExportStore((s) => s.start);
  const [sources, setSources] = useState([]);
  const [startAt, setStartAt] = useState('0:00');
  const [endAt, setEndAt] = useState('');
  const [format, setFormat] = useState('mp4');
  const [quality, setQuality] = useState('medium');
  const [error, setError] = useState(null);

  const onPick = async (paths) => {
    setSources(paths);
    const probe = await window.shakil.export.probe(paths[0]);
    if (probe.ok) setEndAt(formatTimecode(probe.info.durationMs / 1000));
  };

  const run = async () => {
    if (!sources.length) return setError('Choose a video file first.');
    const startSec = parseTimecode(startAt);
    const endSec = parseTimecode(endAt);
    if (endSec <= startSec) return setError('End time must be after start time.');
    setError(null);
    const ext = VIDEO_FORMATS[format].extension;
    const res = await start(
      { operation: OPERATIONS.TRIM, sources, format, params: { startSec, endSec, quality } },
      ext,
      suggestOutputName(sources[0], 'trimmed', ext),
    );
    if (res?.error) setError(res.error);
  };

  return (
    <div className="tool">
      <SourcePicker sources={sources} onPick={onPick} />
      <label className="tool__field"><span>Start</span>
        <input value={startAt} onChange={(e) => setStartAt(e.target.value)} placeholder="0:00" />
      </label>
      <label className="tool__field"><span>End</span>
        <input value={endAt} onChange={(e) => setEndAt(e.target.value)} placeholder="0:10" />
      </label>
      <OptionSelect label="Format" value={format} onChange={setFormat} options={toOptions(VIDEO_FORMATS)} />
      <OptionSelect label="Quality" value={quality} onChange={setQuality} options={toOptions(QUALITIES)} />
      {error && <p className="tool__error">{error}</p>}
      <button className="btn tool__go" onClick={run}>Trim</button>
    </div>
  );
}
