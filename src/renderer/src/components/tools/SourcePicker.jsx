/**
 * Source-file chooser for the Tools panels. Opens the native media picker
 * (single or multi), lists the chosen files by name, and reports the full paths
 * upward. Shows only real files returned by the dialog — never a fake entry.
 */
import { baseNameOf } from '../../features/tools/toolsUtil.js';

export default function SourcePicker({ multi, sources, onPick, label }) {
  const pick = async () => {
    const result = await window.shakil.export.pickSources(multi);
    if (!result.canceled && result.paths.length) {
      onPick(multi ? [...sources, ...result.paths] : result.paths);
    }
  };
  return (
    <div className="tool__source">
      <button className="btn" onClick={pick}>{label ?? (multi ? 'Add files…' : 'Choose file…')}</button>
      {sources.length > 0 && (
        <ul className="tool__files">
          {sources.map((path, index) => (
            <li key={`${path}:${index}`}>{baseNameOf(path)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
