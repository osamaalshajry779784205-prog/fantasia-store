import { create } from 'zustand';

export const useAssistantStore = create((set) => ({
  open: false,
  setOpen: (val) => set({ open: Boolean(val) }),
  toggle: () => set((s) => ({ open: !s.open })),
}));
