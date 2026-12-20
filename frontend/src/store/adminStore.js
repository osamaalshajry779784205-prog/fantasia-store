import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { products as seedProducts, banners as seedBanners } from '../api/demo/data/products';
import { reviews as seedReviews, coupons as seedCoupons } from '../api/demo/data/extras';

/**
 * DEMO ADMIN STORE (Phase 4).
 * Manages local demo overrides for inventory, products, coupons, banners, reviews moderation,
 * and an immutable-style audit log. Replaced by Laravel 12 API in Phase 5.
 */
export const useAdminStore = create(
  persist(
    (set) => ({
      stockOverrides: {}, // { [sku]: number }
      extraProducts: [],
      coupons: seedCoupons,
      banners: seedBanners.map((b) => ({ ...b, active: true })),
      reviews: seedReviews.map((r) => ({ ...r, status: 'approved' })),
      auditLog: [
        {
          id: 'log-seed-1',
          at: '2026-12-20 10:00',
          actor: 'admin@demo.test',
          action: 'INIT',
          target: 'DEMO_STORE',
          detail: 'Seeded initial demo catalog & settings',
        },
      ],

      recordAudit: (actor, action, target, detail) =>
        set((state) => ({
          auditLog: [
            {
              id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              at: new Date().toISOString().replace('T', ' ').slice(0, 16),
              actor,
              action,
              target,
              detail,
            },
            ...state.auditLog,
          ].slice(0, 100),
        })),

      updateVariantStock: (sku, stock, actor) =>
        set((state) => {
          const safeStock = Math.max(0, Math.floor(Number(stock) || 0));
          return {
            stockOverrides: { ...state.stockOverrides, [sku]: safeStock },
            auditLog: [
              {
                id: `log-${Date.now()}`,
                at: new Date().toISOString().replace('T', ' ').slice(0, 16),
                actor,
                action: 'STOCK_UPDATE',
                target: sku,
                detail: `Stock set to ${safeStock}`,
              },
              ...state.auditLog,
            ],
          };
        }),

      addDemoProduct: (prod, actor) =>
        set((state) => ({
          extraProducts: [prod, ...state.extraProducts],
          auditLog: [
            {
              id: `log-${Date.now()}`,
              at: new Date().toISOString().replace('T', ' ').slice(0, 16),
              actor,
              action: 'PRODUCT_CREATE',
              target: prod.slug,
              detail: `Created demo product ${prod.name.ar}`,
            },
            ...state.auditLog,
          ],
        })),

      toggleCoupon: (code, actor) =>
        set((state) => ({
          coupons: state.coupons.map((c) => (c.code === code ? { ...c, active: !c.active } : c)),
          auditLog: [
            {
              id: `log-${Date.now()}`,
              at: new Date().toISOString().replace('T', ' ').slice(0, 16),
              actor,
              action: 'COUPON_TOGGLE',
              target: code,
              detail: `Toggled active state for ${code}`,
            },
            ...state.auditLog,
          ],
        })),

      addCoupon: (coupon, actor) =>
        set((state) => ({
          coupons: [coupon, ...state.coupons],
          auditLog: [
            {
              id: `log-${Date.now()}`,
              at: new Date().toISOString().replace('T', ' ').slice(0, 16),
              actor,
              action: 'COUPON_CREATE',
              target: coupon.code,
              detail: `Created coupon ${coupon.code}`,
            },
            ...state.auditLog,
          ],
        })),

      toggleBanner: (id, actor) =>
        set((state) => ({
          banners: state.banners.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
          auditLog: [
            {
              id: `log-${Date.now()}`,
              at: new Date().toISOString().replace('T', ' ').slice(0, 16),
              actor,
              action: 'BANNER_TOGGLE',
              target: id,
              detail: `Toggled banner ${id}`,
            },
            ...state.auditLog,
          ],
        })),

      moderateReview: (id, status, actor) =>
        set((state) => ({
          reviews: state.reviews.map((r) => (r.id === id ? { ...r, status } : r)),
          auditLog: [
            {
              id: `log-${Date.now()}`,
              at: new Date().toISOString().replace('T', ' ').slice(0, 16),
              actor,
              action: 'REVIEW_MODERATE',
              target: id,
              detail: `Review marked as ${status}`,
            },
            ...state.auditLog,
          ],
        })),
    }),
    { name: 'fantasia_demo_admin_v1' }
  )
);

export function getSeedProducts() {
  return seedProducts;
}
