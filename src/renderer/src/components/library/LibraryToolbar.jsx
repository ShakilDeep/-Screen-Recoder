/**
 * Library toolbar: category tabs (all / video / audio / screenshot) with live
 * counts, a name search box, and a sort selector. All bound to the library
 * store so the list below reflects the current filter, query and sort. Counts
 * come from the real loaded items.
 */
import { Search } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore.js';
import { countByKind, LIBRARY_FILTERS, LIBRARY_SORTS } from '../../features/library/libraryView.js';

const SORT_LABELS = { date: 'Newest', name: 'Name', size: 'Size', duration: 'Duration' };

export default function LibraryToolbar() {
  const { items, filter, query, sort, setFilter, setQuery, setSort } = useLibraryStore();
  const counts = countByKind(items);

  return (
    <div className="libbar">
      <div className="libbar__tabs">
        {LIBRARY_FILTERS.map((f) => (
          <button
            key={f}
            className={`chip${filter === f ? ' chip--active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : f[0].toUpperCase() + f.slice(1)} ({counts[f] ?? 0})
          </button>
        ))}
      </div>
      <div className="libbar__right">
        <label className="libbar__search">
          <Search size={14} />
          <input
            type="search"
            placeholder="Search by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select className="libbar__sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          {LIBRARY_SORTS.map((o) => (
            <option key={o} value={o}>
              Sort: {SORT_LABELS[o]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
