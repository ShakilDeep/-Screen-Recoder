/**
 * Screenshot options bar: the capture-mode toggle (full screen / monitor /
 * window / region), the image format (PNG / JPG), and the save destination with
 * a Change button. All bound to the screenshot store; values feed the real
 * capture request, never a cosmetic label.
 */
import { FolderCog } from 'lucide-react';
import { useScreenshotStore, SCREENSHOT_MODES } from '../../store/screenshotStore.js';

export default function ScreenshotModeBar({ onChangeFolder, disabled }) {
  const { mode, format, savePath, setMode, setFormat } = useScreenshotStore();

  return (
    <div className="shotbar">
      <div className="shotbar__modes">
        {SCREENSHOT_MODES.map((m) => (
          <button
            key={m.id}
            className={`chip${mode === m.id ? ' chip--active' : ''}`}
            onClick={() => setMode(m.id)}
            disabled={disabled}
          >
            {m.label}
          </button>
        ))}
      </div>
      <label className="shotbar__format">
        Format
        <select value={format} onChange={(e) => setFormat(e.target.value)} disabled={disabled}>
          <option value="png">PNG</option>
          <option value="jpg">JPG</option>
        </select>
      </label>
      <button className="btn btn--ghost" onClick={onChangeFolder} disabled={disabled} title={savePath}>
        <FolderCog size={15} /> {savePath ? 'Change folder' : 'Choose folder'}
      </button>
    </div>
  );
}
