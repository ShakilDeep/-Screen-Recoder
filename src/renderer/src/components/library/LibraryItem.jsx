/**
 * One media-library row: thumbnail, name, type-specific metadata, a missing-file
 * badge, and actions (play, open folder, rename, delete). Rename uses an inline
 * input and delete a two-step confirm (remove entry vs. delete file), so a file
 * is never removed from disk without an explicit confirmed choice.
 */
import { useState } from 'react';
import { FolderOpen, Pencil, Play, Trash2 } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore.js';
import { formatTime, formatBytes } from '../../features/recording/formatTime.js';

export default function LibraryItem({ item, selected, onSelect, onPlay }) {
  const { rename, remove } = useLibraryStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.fileName);
  const [confirming, setConfirming] = useState(false);

  const playable = (item.kind === 'video' || item.kind === 'audio') && !item.missing;
  const sub = item.kind === 'screenshot'
    ? `${item.width}×${item.height} · ${formatBytes(item.fileSizeBytes)}`
    : `${formatTime(item.durationMs)} · ${item.width}×${item.height} · ${formatBytes(item.fileSizeBytes)}`;

  const submitRename = async () => {
    setEditing(false);
    if (name && name !== item.fileName) await rename(item, name);
  };

  return (
    <li className={`libitem${selected ? ' libitem--sel' : ''}`} onClick={() => onSelect(item)}>
      {item.thumbnailPath && !item.missing ? (
        <img className="libitem__thumb" src={`file://${item.thumbnailPath}`} alt="" />
      ) : (
        <span className="libitem__thumb libitem__thumb--empty" />
      )}
      <div className="libitem__meta">
        {editing ? (
          <input
            className="libitem__rename"
            value={name}
            autoFocus
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitRename()}
            onBlur={submitRename}
          />
        ) : (
          <span className="libitem__name">
            {item.fileName}
            {item.missing && <span className="libitem__badge">file missing</span>}
          </span>
        )}
        <span className="libitem__sub">{item.kind} · {sub}</span>
      </div>
      <div className="libitem__actions" onClick={(e) => e.stopPropagation()}>
        {playable && (
          <button className="btn" onClick={() => onPlay(item)}><Play size={15} /></button>
        )}
        <button className="btn" onClick={() => window.shakil.library.reveal(item.filePath)} disabled={item.missing}>
          <FolderOpen size={15} />
        </button>
        <button className="btn" onClick={() => { setName(item.fileName); setEditing(true); }}>
          <Pencil size={15} />
        </button>
        <button className="btn btn--stop" onClick={() => setConfirming(true)}><Trash2 size={15} /></button>
      </div>
      {confirming && (
        <div className="libitem__confirm" onClick={(e) => e.stopPropagation()}>
          <span>Delete “{item.fileName}”?</span>
          <button className="btn" onClick={() => { setConfirming(false); remove(item, false); }}>Remove entry</button>
          <button className="btn btn--stop" onClick={() => { setConfirming(false); remove(item, true); }}>Delete file</button>
          <button className="btn btn--ghost" onClick={() => setConfirming(false)}>Cancel</button>
        </div>
      )}
    </li>
  );
}
