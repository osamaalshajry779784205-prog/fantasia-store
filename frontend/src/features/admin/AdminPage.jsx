import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getLanguage } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { makeImage } from '../../api/demo/images';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useAuthStore } from '../../store/authStore';
import { useOrderStore } from '../../store/orderStore';
import { useAdminStore, getSeedProducts } from '../../store/adminStore';
import { useToastStore } from '../../store/toastStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import styles from './AdminPage.module.css';

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];

export default function AdminPage() {
  const { t, i18n } = useTranslation();
  const [tab, setTab] = useState('reports');
  const [pendingCancelOrder, setPendingCancelOrder] = useState(null);

  const currency = usePreferencesStore((s) => s.currency);
  const user = useAuthStore((s) => s.user);
  const orders = useOrderStore((s) => s.orders);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const pushToast = useToastStore((s) => s.push);

  const stockOverrides = useAdminStore((s) => s.stockOverrides);
  const extraProducts = useAdminStore((s) => s.extraProducts);
  const coupons = useAdminStore((s) => s.coupons);
  const banners = useAdminStore((s) => s.banners);
  const reviews = useAdminStore((s) => s.reviews);
  const auditLog = useAdminStore((s) => s.auditLog);
  const updateVariantStock = useAdminStore((s) => s.updateVariantStock);
  const addDemoProduct = useAdminStore((s) => s.addDemoProduct);
  const toggleCoupon = useAdminStore((s) => s.toggleCoupon);
  const addCoupon = useAdminStore((s) => s.addCoupon);
  const toggleBanner = useAdminStore((s) => s.toggleBanner);
  const moderateReview = useAdminStore((s) => s.moderateReview);
  const recordAudit = useAdminStore((s) => s.recordAudit);

  const [newProd, setNewProd] = useState({ nameAr: '', nameEn: '', sku: '', priceSar: '250', stock: '10' });
  const [newCoupon, setNewCoupon] = useState({ code: '', percent: '15', minOrderSar: '200' });

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;
  const actor = user?.email ?? 'admin@demo.test';

  const allProducts = [...extraProducts, ...getSeedProducts()];
  const allVariants = allProducts.flatMap((p) =>
    p.variants.map((v) => ({
      productName: p.name[lang],
      sku: v.sku,
      label: v.label[lang],
      priceMinor: v.priceMinor,
      stock: stockOverrides[v.sku] ?? v.stock,
    }))
  );

  const totalRevenueMinor = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalMinor, 0);
  const lowStockCount = allVariants.filter((v) => v.stock <= 5).length;
  const hiddenReviewsCount = reviews.filter((r) => r.status !== 'approved').length;

  function handleStatusChange(orderId, nextStatus) {
    if (nextStatus === 'cancelled') {
      setPendingCancelOrder(orderId);
      return;
    }
    updateOrderStatus(orderId, nextStatus);
    recordAudit(actor, 'ORDER_STATUS', orderId, `Status changed to ${nextStatus}`);
    pushToast({ type: 'success', message: `${orderId} → ${t(`orders.status.${nextStatus}`)}` });
  }

  function confirmOrderCancel() {
    if (!pendingCancelOrder) return;
    updateOrderStatus(pendingCancelOrder, 'cancelled');
    recordAudit(actor, 'ORDER_CANCEL', pendingCancelOrder, 'Order cancelled by admin');
    pushToast({ type: 'warning', message: `${pendingCancelOrder} → ${t('orders.status.cancelled')}` });
    setPendingCancelOrder(null);
  }

  function handleCreateProduct(e) {
    e.preventDefault();
    if (!newProd.nameAr.trim() || !newProd.sku.trim()) return;
    const slug = `${newProd.sku.trim().toLowerCase()}-${Date.now()}`;
    addDemoProduct(
      {
        id: `p-demo-${Date.now()}`,
        slug,
        vendorId: 'v1',
        brandId: 'b1',
        category: 'perfume',
        name: { ar: newProd.nameAr.trim(), en: newProd.nameEn.trim() || newProd.nameAr.trim() },
        description: { ar: 'منتج تجريبي أُضيف من لوحة الإدارة.', en: 'Demo product added from Admin.' },
        images: [{ src: makeImage({ shape: 'bottle' }), alt: { ar: newProd.nameAr, en: newProd.nameEn }, width: 600, height: 600 }],
        rating: 5,
        reviewCount: 0,
        tags: ['new'],
        variants: [
          {
            sku: newProd.sku.trim().toUpperCase(),
            sizeMl: 50,
            label: { ar: '50 مل', en: '50 ml' },
            priceMinor: Math.max(100, Math.round(Number(newProd.priceSar) * 100)),
            stock: Math.max(0, Math.floor(Number(newProd.stock))),
          },
        ],
      },
      actor
    );
    setNewProd({ nameAr: '', nameEn: '', sku: '', priceSar: '250', stock: '10' });
    pushToast({ type: 'success', message: t('admin.addProduct') });
  }

  function handleCreateCoupon(e) {
    e.preventDefault();
    const code = newCoupon.code.trim().toUpperCase();
    if (!code) return;
    addCoupon(
      {
        code,
        type: 'percent',
        value: Math.min(80, Math.max(1, Number(newCoupon.percent) || 10)),
        minOrderMinor: Math.max(0, Math.round(Number(newCoupon.minOrderSar) * 100)),
        active: true,
        label: { ar: `خصم ${newCoupon.percent}٪`, en: `${newCoupon.percent}% off` },
      },
      actor
    );
    setNewCoupon({ code: '', percent: '15', minOrderSar: '200' });
    pushToast({ type: 'success', message: code });
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <h1 style={{ margin: 0 }}>{t('admin.title')}</h1>
        <Badge tone="warning">{t('common.demoBadge')}</Badge>
      </div>

      <div className={styles.tabs} role="tablist">
        {[
          ['reports', 'admin.tabReports'],
          ['products', 'admin.tabProducts'],
          ['orders', 'admin.tabOrders'],
          ['coupons', 'admin.tabCoupons'],
          ['banners', 'admin.tabBanners'],
          ['reviews', 'admin.tabReviews'],
          ['audit', 'admin.tabAudit'],
        ].map(([key, labelKey]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`${styles.tabBtn} ${tab === key ? styles.tabActive : ''}`}
            onClick={() => setTab(key)}
          >
            {t(labelKey)}
          </button>
        ))}
      </div>

      {tab === 'reports' && (
        <div className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}>{t('admin.kpiOrders')}</div>
            <div className={styles.kpiVal}>{orders.length}</div>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}>{t('admin.kpiRevenue')}</div>
            <div className={styles.kpiVal}>{formatMoney(totalRevenueMinor, { currency, locale })}</div>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}>{t('admin.kpiLowStock')}</div>
            <div className={styles.kpiVal}>{lowStockCount}</div>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}>{t('admin.kpiPendingReviews')}</div>
            <div className={styles.kpiVal}>{hiddenReviewsCount}</div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <>
          <form className={styles.card} onSubmit={handleCreateProduct}>
            <h2>{t('admin.addProduct')}</h2>
            <div className={styles.inlineForm}>
              <Input label={t('admin.productNameAr')} value={newProd.nameAr} onChange={(e) => setNewProd({ ...newProd, nameAr: e.target.value })} required />
              <Input label={t('admin.productNameEn')} value={newProd.nameEn} onChange={(e) => setNewProd({ ...newProd, nameEn: e.target.value })} />
              <Input label={t('admin.sku')} value={newProd.sku} onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })} required />
              <Input label={t('admin.priceSar')} type="number" min="1" value={newProd.priceSar} onChange={(e) => setNewProd({ ...newProd, priceSar: e.target.value })} />
              <Input label={t('admin.stock')} type="number" min="0" value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} />
              <Button type="submit">{t('admin.save')}</Button>
            </div>
          </form>

          <div className={styles.card}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t('account.reviewProduct')}</th>
                  <th>{t('admin.sku')}</th>
                  <th>{t('admin.priceSar')}</th>
                  <th>{t('admin.stock')}</th>
                </tr>
              </thead>
              <tbody>
                {allVariants.slice(0, 15).map((v) => (
                  <tr key={v.sku}>
                    <td>{v.productName} ({v.label})</td>
                    <td>{v.sku}</td>
                    <td>{formatMoney(v.priceMinor, { currency, locale })}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        aria-label={`stock-${v.sku}`}
                        className={styles.stockInput}
                        value={v.stock}
                        onChange={(e) => updateVariantStock(v.sku, e.target.value, actor)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div className={styles.card}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('checkout.orderNumber')}</th>
                <th>{t('cart.total')}</th>
                <th>{t('admin.auditAction')}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.id}</strong></td>
                  <td>{formatMoney(order.totalMinor, { currency, locale })}</td>
                  <td>
                    <select
                      aria-label={`status-${order.id}`}
                      className={styles.select}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>{t(`orders.status.${st}`)}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'coupons' && (
        <>
          <form className={styles.card} onSubmit={handleCreateCoupon}>
            <h2>{t('admin.addCoupon')}</h2>
            <div className={styles.inlineForm}>
              <Input label={t('admin.couponCode')} value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })} required />
              <Input label={t('admin.discountPercent')} type="number" min="1" max="80" value={newCoupon.percent} onChange={(e) => setNewCoupon({ ...newCoupon, percent: e.target.value })} />
              <Input label={t('admin.minOrderSar')} type="number" min="0" value={newCoupon.minOrderSar} onChange={(e) => setNewCoupon({ ...newCoupon, minOrderSar: e.target.value })} />
              <Button type="submit">{t('admin.save')}</Button>
            </div>
          </form>

          <div className={styles.card}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t('admin.couponCode')}</th>
                  <th>{t('admin.auditDetail')}</th>
                  <th>{t('admin.auditAction')}</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.code}>
                    <td><strong>{c.code}</strong></td>
                    <td>{c.label[lang]}</td>
                    <td>
                      <Button
                        size="sm"
                        variant={c.active ? 'secondary' : 'primary'}
                        onClick={() => toggleCoupon(c.code, actor)}
                      >
                        {c.active ? t('admin.active') : t('admin.inactive')}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'banners' && (
        <div className={styles.card}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>{t('admin.auditDetail')}</th>
                <th>{t('admin.auditAction')}</th>
              </tr>
            </thead>
            <tbody>
              {banners.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.title[lang]}</td>
                  <td>
                    <Button size="sm" variant="secondary" onClick={() => toggleBanner(b.id, actor)}>
                      {b.active ? t('admin.active') : t('admin.inactive')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reviews' && (
        <div className={styles.card}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('admin.auditActor')}</th>
                <th>{t('admin.auditDetail')}</th>
                <th>{t('admin.auditAction')}</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td>{r.author} ({r.rating}★)</td>
                  <td>{r.title[lang]} — {r.body[lang]}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <Badge tone={r.status === 'approved' ? 'success' : 'warning'}>
                        {r.status === 'approved' ? t('admin.approved') : t('admin.hidden')}
                      </Badge>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          moderateReview(r.id, r.status === 'approved' ? 'hidden' : 'approved', actor)
                        }
                      >
                        {r.status === 'approved' ? t('admin.hide') : t('admin.approve')}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className={styles.card}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('admin.auditTime')}</th>
                <th>{t('admin.auditActor')}</th>
                <th>{t('admin.auditAction')}</th>
                <th>{t('admin.auditTarget')}</th>
                <th>{t('admin.auditDetail')}</th>
              </tr>
            </thead>
            <tbody>
              {auditLog.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.at}</td>
                  <td>{entry.actor}</td>
                  <td><Badge tone="neutral">{entry.action}</Badge></td>
                  <td>{entry.target}</td>
                  <td>{entry.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancelOrder)}
        title={t('admin.confirmCancelTitle')}
        description={t('admin.confirmCancelDesc', { id: pendingCancelOrder ?? '' })}
        onConfirm={confirmOrderCancel}
        onCancel={() => setPendingCancelOrder(null)}
      />
    </div>
  );
}
