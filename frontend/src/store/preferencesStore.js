import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CURRENCIES, DEFAULT_CURRENCY } from '../config/store';

export const usePreferencesStore = create(
  persist(
    (set) => ({
      currency: DEFAULT_CURRENCY,
      setCurrency: (code) => {
        if (CURRENCIES[code]) set({ currency: code });
      },
    }),
    { name: 'fantasia_prefs' }
  )
);
