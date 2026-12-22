/**
 * Merge tool (PROC-002): concatenates two or more videos into one via a real
 * FFmpeg concat job, re-encoding to a common codec so clips with differing
 * parameters join cleanly. Sources are added in order and never modified.
 */
import { useState } from 'react';
import { useExportStore } from '../../store/exportStore.js';
import SourcePicker from './SourcePicker.jsx';
import OptionSelect from './OptionSelect.jsx';
import { OPERATIONS, VIDEO_FORMATS, QUALITIES } from '../../../../shared/constants/processing.js';
import { suggestOutputName, toOptions } from '../../features/tools/toolsUtil.js';

export default function MergePanel() {
  const start = useExportStore((s) => s.start);
  const [sources, setSources] = useState([]);
  const [format, setFormat] = useState('mp4');
  const [quality, setQuality] = useState('medium');
  const [error, setError] = useState(null);

  const run = async () => {
    if (sources.length < 2) return setError('Add at least two videos to merge.');
    setError(null);
    const ext = VIDEO_FORMATS[format].extension;
    const res = await start(
      { operation: OPERATIONS.MERGE, sources, format, params: { quality } },
      ext,
      suggestOutputName(sources[0], 'merged', ext),
    );
    if (res?.error) setError(res.error);
  };

  return (
    <div className="tool">
      <SourcePicker multi sources={sources} onPick={setSources} />
      {sources.length > 0 && (
        <button className="btn btn--ghost" onClick={() => setSources([])}>Clear list</button>
      )}
      <OptionSelect label="Format" value={format} onChange={setFormat} options={toOptions(VIDEO_FORMATS)} />
      <OptionSelect label="Quality" value={quality} onChange={setQuality} options={toOptions(QUALITIES)} />
      {error && <p className="tool__error">{error}</p>}
      <button className="btn tool__go" onClick={run}>Merge</button>
    </div>
  );
}
