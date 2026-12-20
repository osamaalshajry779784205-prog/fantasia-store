import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * DEMO AUTH STORE (Phases 1-4).
 * Clearly labeled as DEMO authentication — real auth uses Laravel Sanctum in Phase 5.
 * Never store real passwords or secrets here.
 */
const DEMO_ACCOUNTS = [
  { id: 'u-customer', name: 'نورة العتيبي', email: 'noura@demo.test', role: 'customer', phone: '0501234567' },
  { id: 'u-admin', name: 'مدير المتجر (تجريبي)', email: 'admin@demo.test', role: 'admin', phone: '0500000001' },
];

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accounts: DEMO_ACCOUNTS,
      addresses: [
        {
          id: 'addr-1',
          userId: 'u-customer',
          label: 'المنزل',
          fullName: 'نورة العتيبي',
          phone: '0501234567',
          city: 'الرياض',
          district: 'الياسمين',
          street: 'شارع العليا، مبنى 14',
        },
      ],
      userReviews: [],

      demoLoginByEmail: (email) => {
        const clean = String(email).trim().toLowerCase();
        const found = get().accounts.find((a) => a.email.toLowerCase() === clean);
        if (!found) return null;
        set({ user: found });
        return found;
      },

      demoRegister: ({ name, email, phone }) => {
        const clean = String(email).trim().toLowerCase();
        if (get().accounts.some((a) => a.email.toLowerCase() === clean)) {
          return { error: 'EMAIL_EXISTS' };
        }
        const created = {
          id: `u-${Date.now()}`,
          name: name.trim(),
          email: clean,
          phone: phone?.trim() ?? '',
          role: 'customer',
        };
        set((state) => ({
          accounts: [...state.accounts, created],
          user: created,
        }));
        return { user: created };
      },

      demoLogin: (user) => set({ user }),
      logout: () => set({ user: null }),

      addAddress: (addr) =>
        set((state) => ({
          addresses: [
            ...state.addresses,
            { ...addr, id: `addr-${Date.now()}`, userId: state.user?.id ?? 'guest' },
          ],
        })),

      removeAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.filter((a) => a.id !== id),
        })),

      addUserReview: (review) =>
        set((state) => ({
          userReviews: [
            { ...review, id: `ur-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) },
            ...state.userReviews,
          ],
        })),
    }),
    { name: 'fantasia_demo_auth' }
  )
);
