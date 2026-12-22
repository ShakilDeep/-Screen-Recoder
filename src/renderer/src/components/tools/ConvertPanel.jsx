/**
 * Convert tool (PROC-003): changes a video's container, resolution and quality
 * via a real FFmpeg job. Picks a source, lets the user choose format / target
 * resolution / quality, then enqueues the export against a chosen destination.
 * The source file is never modified.
 */
import { useState } from 'react';
import { useExportStore } from '../../store/exportStore.js';
import SourcePicker from './SourcePicker.jsx';
import OptionSelect from './OptionSelect.jsx';
import { OPERATIONS, VIDEO_FORMATS, RESOLUTIONS, QUALITIES } from '../../../../shared/constants/processing.js';
import { suggestOutputName, toOptions } from '../../features/tools/toolsUtil.js';

export default function ConvertPanel() {
  const start = useExportStore((s) => s.start);
  const [sources, setSources] = useState([]);
  const [format, setFormat] = useState('mp4');
  const [resolution, setResolution] = useState('source');
  const [quality, setQuality] = useState('medium');
  const [error, setError] = useState(null);

  const run = async () => {
    if (!sources.length) return setError('Choose a video file first.');
    setError(null);
    const ext = VIDEO_FORMATS[format].extension;
    const res = await start(
      { operation: OPERATIONS.CONVERT, sources, format, params: { resolution, quality } },
      ext,
      suggestOutputName(sources[0], 'converted', ext),
    );
    if (res?.error) setError(res.error);
  };

  return (
    <div className="tool">
      <SourcePicker sources={sources} onPick={setSources} />
      <OptionSelect label="Format" value={format} onChange={setFormat} options={toOptions(VIDEO_FORMATS)} />
      <OptionSelect label="Resolution" value={resolution} onChange={setResolution} options={toOptions(RESOLUTIONS)} />
      <OptionSelect label="Quality" value={quality} onChange={setQuality} options={toOptions(QUALITIES)} />
      {error && <p className="tool__error">{error}</p>}
      <button className="btn tool__go" onClick={run}>Convert</button>
    </div>
  );
}
