/**
 * Media library (spec §5.2/§5.3). Lists the real recordings and screenshots
 * persisted in SQLite with category tabs, search and sort, plays a selected
 * video/audio/image in the in-app player, shows file details, and supports
 * rename, delete and open-folder. Reloads when a new recording finishes.
 */
import { useEffect, useMemo, useState } from 'react';
import { useLibraryStore } from '../store/libraryStore.js';
import { useRecordingStore } from '../store/recordingStore.js';
import { viewItems } from '../features/library/libraryView.js';
import LibraryToolbar from '../components/library/LibraryToolbar.jsx';
import LibraryItem from '../components/library/LibraryItem.jsx';
import MediaPlayer from '../components/library/MediaPlayer.jsx';
import DetailsPanel from '../components/library/DetailsPanel.jsx';
import RecoveryBanner from '../components/library/RecoveryBanner.jsx';

const keyOf = (item) => `${item.kind}:${item.id}`;

export default function LibraryPage() {
  const { items, filter, query, sort, selectedKey, select, load } = useLibraryStore();
  const lastRecording = useRecordingStore((s) => s.lastRecording);
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    load();
  }, [lastRecording]);

  const view = useMemo(() => viewItems(items, { filter, query, sort }), [items, filter, query, sort]);
  const selected = items.find((i) => keyOf(i) === selectedKey) ?? null;

  return (
    <div className="library">
      <h2>Library</h2>
      <LibraryToolbar />
      <RecoveryBanner />
      {view.length === 0 ? (
        <p className="library__empty">No media yet. Record your screen or capture a screenshot from the Home page.</p>
      ) : (
        <div className="library__split">
          <ul className="library__list">
            {view.map((item) => (
              <LibraryItem
                key={keyOf(item)}
                item={item}
                selected={selectedKey === keyOf(item)}
                onSelect={(it) => select(keyOf(it))}
                onPlay={setPlaying}
              />
            ))}
          </ul>
          <aside className="library__aside">
            {playing && <MediaPlayer item={playing} onClose={() => setPlaying(null)} />}
            <DetailsPanel item={selected} />
          </aside>
        </div>
      )}
    </div>
  );
}
