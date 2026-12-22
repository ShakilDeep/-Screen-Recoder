/**
 * Banner shown atop the library when interrupted recordings are found on disk
 * (plan 5.2, recoverable state). Lists each leftover partial capture with its
 * size and start time and offers an explicit Recover (finalize into the library)
 * or Discard action per item, so a crashed session is never silently lost.
 */
import { useState } from 'react';
import { LifeBuoy, RotateCcw, Trash2 } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore.js';
import { formatBytes } from '../../features/recording/formatTime.js';

export default function RecoveryBanner() {
  const { recoverable, recover, discard } = useLibraryStore();
  const [busy, setBusy] = useState(null);

  if (!recoverable.length) return null;

  const run = async (sessionId, action) => {
    setBusy(sessionId);
    await (action === 'recover' ? recover(sessionId) : discard(sessionId));
    setBusy(null);
  };

  return (
    <div className="recovery">
      <div className="recovery__head">
        <LifeBuoy size={16} /> {recoverable.length} interrupted recording(s) can be recovered.
      </div>
      <ul className="recovery__list">
        {recoverable.map((r) => (
          <li key={r.sessionId} className="recovery__row">
            <span className="recovery__name">
              {r.baseName} · {formatBytes(r.sizeBytes)}
              {r.startedAt ? ` · ${new Date(r.startedAt).toLocaleString()}` : ''}
            </span>
            <span className="recovery__actions">
              <button className="btn btn--record" disabled={busy === r.sessionId} onClick={() => run(r.sessionId, 'recover')}>
                <RotateCcw size={14} /> Recover
              </button>
              <button className="btn btn--stop" disabled={busy === r.sessionId} onClick={() => run(r.sessionId, 'discard')}>
                <Trash2 size={14} /> Discard
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
