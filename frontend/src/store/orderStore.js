import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * DEMO ORDERS STORE (Phases 3-4).
 * Includes idempotencyKey protection to prevent duplicate order creation.
 * In Phase 5, orders are created transactionally on the Laravel server.
 */
const SEED_ORDERS = [
  {
    id: 'FS-2026-1001',
    idempotencyKey: 'seed-1001',
    userId: 'u-customer',
    status: 'shipped',
    paymentMethod: 'cod',
    deliveryMethod: 'standard',
    createdAt: '2026-12-15',
    address: {
      fullName: 'نورة العتيبي',
      phone: '0501234567',
      city: 'الرياض',
      district: 'الياسمين',
      street: 'شارع العليا، مبنى 14',
    },
    items: [
      { productId: 'p1', sku: 'FS-001', name: { ar: 'Dior Homme Parfum - عطرديور هوم', en: 'Dior Homme Parfum - عطرديور هوم' }, variantLabel: { ar: 'العبوة الأصلية', en: 'Standard' }, priceMinor: 85000, quantity: 1 },
    ],
    subtotalMinor: 85000,
    discountMinor: 8500,
    giftWrapMinor: 0,
    shippingMinor: 0,
    totalMinor: 76500,
    couponCode: 'WELCOME10',
    giftMessage: '',
  },
];

export const useOrderStore = create(
  persist(
    (set, get) => ({
      orders: SEED_ORDERS,

      createOrder: (payload) => {
        if (payload.idempotencyKey) {
          const existing = get().orders.find((o) => o.idempotencyKey === payload.idempotencyKey);
          if (existing) return existing;
        }
        const id = `FS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const order = {
          ...payload,
          id,
          status: 'confirmed',
          createdAt: new Date().toISOString().slice(0, 10),
        };
        set((state) => ({ orders: [order, ...state.orders] }));
        return order;
      },

      getOrderById: (id) =>
        get().orders.find((o) => o.id.toLowerCase() === String(id ?? '').trim().toLowerCase()) ?? null,

      updateOrderStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),
    }),
    { name: 'fantasia_demo_orders_v1' }
  )
);
