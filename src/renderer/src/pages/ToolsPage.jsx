/**
 * Video Tools page (spec §7, Milestone 6). Tabs for Trim, Merge, Convert and
 * Extract Audio — each a real FFmpeg-backed export — above a live export queue.
 * Loads the queue and detected encoders on mount and mirrors job events, so the
 * UI always reflects the real main-process queue. Matches the mockup's tools.
 */
import { useEffect, useState } from 'react';
import { useExportStore } from '../store/exportStore.js';
import TrimPanel from '../components/tools/TrimPanel.jsx';
import MergePanel from '../components/tools/MergePanel.jsx';
import ConvertPanel from '../components/tools/ConvertPanel.jsx';
import ExtractAudioPanel from '../components/tools/ExtractAudioPanel.jsx';
import ExportQueue from '../components/tools/ExportQueue.jsx';

const TABS = [
  ['trim', 'Trim', TrimPanel],
  ['merge', 'Merge', MergePanel],
  ['convert', 'Convert', ConvertPanel],
  ['extract', 'Extract Audio', ExtractAudioPanel],
];

export default function ToolsPage() {
  const [tab, setTab] = useState('trim');
  const { load, setJobs } = useExportStore();

  useEffect(() => {
    load();
    return window.shakil.export.onEvent((payload) => setJobs(payload.jobs));
  }, [load, setJobs]);

  const Panel = TABS.find(([id]) => id === tab)[2];

  return (
    <div className="tools">
      <h2>Video Tools</h2>
      <div className="tools__tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="tools__panel">
        <Panel />
      </div>
      <ExportQueue />
    </div>
  );
}
