/**
 * Extract-audio tool (PROC-004): writes the audio track of a video to a chosen
 * audio format (m4a / mp3 / wav) via a real FFmpeg job. The video source is left
 * intact; only a new audio file is produced.
 */
import { useState } from 'react';
import { useExportStore } from '../../store/exportStore.js';
import SourcePicker from './SourcePicker.jsx';
import OptionSelect from './OptionSelect.jsx';
import { OPERATIONS, AUDIO_FORMATS } from '../../../../shared/constants/processing.js';
import { suggestOutputName, toOptions } from '../../features/tools/toolsUtil.js';

export default function ExtractAudioPanel() {
  const start = useExportStore((s) => s.start);
  const [sources, setSources] = useState([]);
  const [audioFormat, setAudioFormat] = useState('m4a');
  const [error, setError] = useState(null);

  const run = async () => {
    if (!sources.length) return setError('Choose a video file first.');
    setError(null);
    const ext = AUDIO_FORMATS[audioFormat].extension;
    const res = await start(
      { operation: OPERATIONS.EXTRACT_AUDIO, sources, params: { audioFormat } },
      ext,
      suggestOutputName(sources[0], 'audio', ext),
    );
    if (res?.error) setError(res.error);
  };

  return (
    <div className="tool">
      <SourcePicker sources={sources} onPick={setSources} />
      <OptionSelect label="Audio format" value={audioFormat} onChange={setAudioFormat} options={toOptions(AUDIO_FORMATS)} />
      {error && <p className="tool__error">{error}</p>}
      <button className="btn tool__go" onClick={run}>Extract audio</button>
    </div>
  );
}
