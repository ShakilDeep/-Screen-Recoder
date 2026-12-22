/**
 * Pure view logic for the media library: category filtering, name search, and
 * sorting (date / name / size / duration). Operates on the unified library item
 * list from the main process and returns a new array, so the store and the UI
 * stay thin. No React or DOM, so it is unit-testable in isolation.
 */
export const LIBRARY_FILTERS = ['all', 'video', 'audio', 'screenshot'];
export const LIBRARY_SORTS = ['date', 'name', 'size', 'duration'];

export function filterItems(items, filter) {
  return !filter || filter === 'all' ? items : items.filter((i) => i.kind === filter);
}

export function searchItems(items, query) {
  const q = String(query ?? '').trim().toLowerCase();
  return q ? items.filter((i) => String(i.fileName).toLowerCase().includes(q)) : items;
}

const COMPARATORS = {
  date: (a, b) => b.createdAt - a.createdAt,
  name: (a, b) => String(a.fileName).localeCompare(String(b.fileName)),
  size: (a, b) => (b.fileSizeBytes ?? 0) - (a.fileSizeBytes ?? 0),
  duration: (a, b) => (b.durationMs ?? 0) - (a.durationMs ?? 0),
};

export function sortItems(items, sort) {
  return [...items].sort(COMPARATORS[sort] ?? COMPARATORS.date);
}

export function viewItems(items, { filter, query, sort } = {}) {
  return sortItems(searchItems(filterItems(items, filter), query), sort);
}

export function countByKind(items) {
  return items.reduce(
    (acc, i) => ({ ...acc, all: acc.all + 1, [i.kind]: (acc[i.kind] ?? 0) + 1 }),
    { all: 0, video: 0, audio: 0, screenshot: 0 },
  );
}
