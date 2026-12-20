import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Persistent cart & wishlist store.
 * Supports guest cart, user-scoped saved carts (demo), and deterministic merge after login.
 */
export const GIFT_WRAP_FEE_MINOR = 2500; // 25 SAR demo fee

function mergeItemLists(baseItems, incomingItems) {
  const map = new Map();
  for (const item of [...baseItems, ...incomingItems]) {
    const key = `${item.productId}::${item.sku}`;
    const prev = map.get(key);
    if (prev) {
      map.set(key, {
        ...prev,
        quantity: Math.min(item.maxStock ?? prev.maxStock ?? 99, prev.quantity + item.quantity),
      });
    } else {
      map.set(key, { ...item });
    }
  }
  return Array.from(map.values());
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // { productId, sku, quantity, maxStock? }
      userCarts: {}, // { [userId]: items[] } — demo persistence per account
      wishlist: [], // productId[]
      giftWrap: false,
      giftMessage: '',
      couponCode: '',
      couponDiscountMinor: 0,

      totalCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

      addItem: (productId, sku, quantity = 1, maxStock = 99) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === productId && i.sku === sku);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === productId && i.sku === sku
                  ? { ...i, maxStock, quantity: Math.min(maxStock, i.quantity + quantity) }
                  : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { productId, sku, quantity: Math.min(maxStock, quantity), maxStock },
            ],
          };
        }),

      updateQuantity: (productId, sku, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => !(i.productId === productId && i.sku === sku)),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId && i.sku === sku
                ? { ...i, quantity: Math.min(i.maxStock ?? 99, quantity) }
                : i
            ),
          };
        }),

      removeItem: (productId, sku) =>
        set((state) => ({
          items: state.items.filter((i) => !(i.productId === productId && i.sku === sku)),
        })),

      setGiftOptions: ({ giftWrap, giftMessage }) =>
        set((state) => ({
          giftWrap: giftWrap ?? state.giftWrap,
          giftMessage: giftMessage !== undefined ? String(giftMessage).slice(0, 200) : state.giftMessage,
        })),

      setCoupon: (code, discountMinor) =>
        set({ couponCode: code, couponDiscountMinor: discountMinor }),

      clearCoupon: () => set({ couponCode: '', couponDiscountMinor: 0 }),

      /** Merge current guest cart with the logged-in user's saved cart. */
      mergeOnLogin: (userId) =>
        set((state) => {
          const saved = state.userCarts[userId] ?? [];
          const merged = mergeItemLists(saved, state.items);
          return {
            items: merged,
            userCarts: { ...state.userCarts, [userId]: merged },
          };
        }),

      /** Snapshot current items into the user's bucket before logout. */
      saveForUser: (userId) =>
        set((state) => ({
          userCarts: { ...state.userCarts, [userId]: state.items },
          items: [],
          couponCode: '',
          couponDiscountMinor: 0,
        })),

      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),

      clearCart: () =>
        set({ items: [], giftWrap: false, giftMessage: '', couponCode: '', couponDiscountMinor: 0 }),
    }),
    { name: 'fantasia_cart_v1' }
  )
);
