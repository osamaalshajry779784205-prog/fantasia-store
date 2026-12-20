import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_RECENT = 8;

export const useRecentStore = create(
  persist(
    (set) => ({
      viewedSlugs: [],
      recentSearches: [],
      recordView: (slug) =>
        set((state) => ({
          viewedSlugs: [slug, ...state.viewedSlugs.filter((s) => s !== slug)].slice(0, MAX_RECENT),
        })),
      recordSearch: (term) => {
        const clean = String(term ?? '').trim();
        if (!clean) return;
        set((state) => ({
          recentSearches: [clean, ...state.recentSearches.filter((t) => t !== clean)].slice(0, 6),
        }));
      },
      clearSearches: () => set({ recentSearches: [] }),
    }),
    { name: 'fantasia_recent_v1' }
  )
);
