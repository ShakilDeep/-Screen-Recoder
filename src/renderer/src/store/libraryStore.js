/**
 * Media-library store. Loads the unified item list (recordings + screenshots)
 * from the main process and holds the active category filter, search query,
 * sort key and the selected item. Rename and delete delegate to main and then
 * reload, so the UI always reflects the real persisted state.
 */
import { create } from 'zustand';

export const useLibraryStore = create((set, get) => ({
  items: [],
  recoverable: [],
  filter: 'all',
  query: '',
  sort: 'date',
  selectedKey: null,
  loading: false,
  error: null,
  setFilter: (filter) => set({ filter }),
  setQuery: (query) => set({ query }),
  setSort: (sort) => set({ sort }),
  select: (selectedKey) => set({ selectedKey }),
  load: async () => {
    set({ loading: true, error: null });
    try {
      const [{ items }, { items: recoverable }] = await Promise.all([
        window.shakil.library.items(),
        window.shakil.library.recoverable(),
      ]);
      set({ items, recoverable, loading: false });
    } catch {
      set({ loading: false, error: 'Could not load the library.' });
    }
  },
  recover: async (sessionId) => {
    const res = await window.shakil.library.recover(sessionId);
    await get().load();
    return res;
  },
  discard: async (sessionId) => {
    await window.shakil.library.discard(sessionId);
    await get().load();
  },
  rename: async (item, name) => {
    const res = await window.shakil.library.rename(item.kind, item.id, name);
    if (res.ok) await get().load();
    return res;
  },
  remove: async (item, deleteFile) => {
    const res = await window.shakil.library.remove(item.kind, item.id, deleteFile);
    if (res.ok) {
      if (get().selectedKey === `${item.kind}:${item.id}`) set({ selectedKey: null });
      await get().load();
    }
    return res;
  },
}));
