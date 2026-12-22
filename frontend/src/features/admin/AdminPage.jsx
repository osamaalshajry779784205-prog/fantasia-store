import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getLanguage, STORE } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { makeImage } from '../../api/demo/images';
import { apiClient, isApiMode } from '../../api/client';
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
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api').replace(/\/api\/?$/, '');

export default function AdminPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('reports');
  const [pendingCancelOrder, setPendingCancelOrder] = useState(null);
  const [pendingDeleteProduct, setPendingDeleteProduct] = useState(null);
  const [productQuery, setProductQuery] = useState('');
  const [csvText, setCsvText] = useState('name_ar,name_en,sku,price_minor,stock,status\n');
  const [csvReport, setCsvReport] = useState(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [rowEdits, setRowEdits] = useState({});
  const [storeSettings, setStoreSettings] = useState({
    store_name_ar: STORE.name.ar,
    store_name_en: STORE.name.en,
    theme_primary: '#5B2145',
    theme_sale: '#D97706',
    contact_email: 'support@fantasiastore.test',
    contact_phone: '+966500000000',
    assistant_enabled: true,
    assistant_name: 'مساعد التسوّق',
    assistant_welcome_ar: 'مرحباً بك! كيف أساعدك اليوم في اختيار عطرك أو مستحضراتك؟',
    assistant_tone: 'friendly',
    assistant_daily_limit: 30,
    assistant_extra_instructions: '',
    assistant_usage_count: 0,
  });

  const currency = usePreferencesStore((s) => s.currency);
  const user = useAuthStore((s) => s.user);
  const demoOrders = useOrderStore((s) => s.orders);
  const updateDemoOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const pushToast = useToastStore((s) => s.push);

  const stockOverrides = useAdminStore((s) => s.stockOverrides);
  const extraProducts = useAdminStore((s) => s.extraProducts);
  const demoCoupons = useAdminStore((s) => s.coupons);
  const demoBanners = useAdminStore((s) => s.banners);
  const demoReviews = useAdminStore((s) => s.reviews);
  const demoAuditLog = useAdminStore((s) => s.auditLog);
  const updateDemoVariantStock = useAdminStore((s) => s.updateVariantStock);
  const addDemoProduct = useAdminStore((s) => s.addDemoProduct);
  const toggleDemoCoupon = useAdminStore((s) => s.toggleCoupon);
  const addDemoCoupon = useAdminStore((s) => s.addCoupon);
  const toggleDemoBanner = useAdminStore((s) => s.toggleBanner);
  const moderateDemoReview = useAdminStore((s) => s.moderateReview);
  const recordAudit = useAdminStore((s) => s.recordAudit);

  const [newProd, setNewProd] = useState({
    nameAr: '',
    nameEn: '',
    sku: '',
    priceMinor: '25000',
    stock: '10',
    categoryId: '',
    imageUrl: '',
  });
  const [newCoupon, setNewCoupon] = useState({ code: '', percent: '15', minOrderSar: '200' });

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;
  const actor = user?.email ?? 'admin@demo.test';

  // Live API queries (active only when VITE_DATA_MODE=api)
  const { data: apiDashboard } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiClient.adminDashboard(),
    enabled: isApiMode,
  });
  const { data: apiProductsRes } = useQuery({
    queryKey: ['admin-products', productQuery],
    queryFn: () => apiClient.adminListProducts({ q: productQuery, perPage: 50 }),
    enabled: isApiMode,
  });
  const { data: apiCategoriesRes } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => apiClient.adminListCategories(),
    enabled: isApiMode,
  });
  const { data: apiOrdersRes } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => apiClient.adminListOrders(),
    enabled: isApiMode,
  });
  const { data: apiCouponsRes } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => apiClient.adminListCoupons(),
    enabled: isApiMode,
  });
  const { data: apiBannersRes } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: () => apiClient.adminListBanners(),
    enabled: isApiMode,
  });
  const { data: apiReviewsRes } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => apiClient.adminListReviews(),
    enabled: isApiMode,
  });
  const { data: apiAuditRes } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: () => apiClient.adminAuditLogs(),
    enabled: isApiMode,
  });

  const apiCategories = apiCategoriesRes?.categories ?? [];
  const orders = isApiMode ? (apiOrdersRes?.orders ?? []) : demoOrders;
  const coupons = isApiMode ? (apiCouponsRes?.coupons ?? []) : demoCoupons;
  const banners = isApiMode ? (apiBannersRes?.banners ?? []) : demoBanners;
  const reviews = isApiMode ? (apiReviewsRes?.reviews ?? []) : demoReviews;
  const auditLog = isApiMode
    ? (apiAuditRes?.logs ?? []).map((l) => ({
        id: l.id,
        at: l.created_at?.slice(0, 16).replace('T', ' ') ?? '',
        actor: l.actor,
        action: l.action,
        target: l.target,
        detail: l.detail,
      }))
    : demoAuditLog;

  const allProducts = isApiMode ? (apiProductsRes?.items ?? []) : [...extraProducts, ...getSeedProducts()];
  const allVariants = allProducts
    .flatMap((p) =>
      (p.variants ?? []).map((v) => ({
        productId: p.id,
        productName: p.name?.[lang] ?? p.name?.ar ?? '',
        productNameAr: p.name?.ar ?? '',
        sku: v.sku,
        label: v.label?.[lang] ?? v.label?.ar ?? '',
        priceMinor: v.price_minor ?? v.priceMinor ?? 0,
        stock: isApiMode ? (v.stock ?? 0) : (stockOverrides[v.sku] ?? v.stock),
      }))
    )
    .filter((v) => {
      if (isApiMode || !productQuery.trim()) return true;
      const q = productQuery.trim().toLowerCase();
      return v.productName.toLowerCase().includes(q) || v.sku.toLowerCase().includes(q);
    });

  const totalRevenueMinor = isApiMode
    ? (apiDashboard?.kpis?.totalRevenueMinor ?? 0)
    : orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.totalMinor, 0);
  const lowStockCount = isApiMode
    ? (apiDashboard?.kpis?.lowStockCount ?? 0)
    : allVariants.filter((v) => v.stock <= 5).length;
  const hiddenReviewsCount = isApiMode
    ? (apiDashboard?.kpis?.pendingReviewsCount ?? 0)
    : reviews.filter((r) => r.status !== 'approved').length;

  function invalidateAllAdmin() {
    queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
    queryClient.invalidateQueries({ queryKey: ['admin-banners'] });
    queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    queryClient.invalidateQueries({ queryKey: ['admin-audit'] });
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['home'] });
    queryClient.invalidateQueries({ queryKey: ['home-all-products'] });
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isApiMode) {
      pushToast({ type: 'info', message: lang === 'ar' ? 'رفع الصور يعمل في وضع API.' : 'Image upload runs in API mode.' });
      return;
    }
    setUploadingImg(true);
    try {
      const res = await apiClient.adminUploadImage(file);
      const fullUrl = res.url?.startsWith('http') ? res.url : `${API_ORIGIN}${res.url}`;
      setNewProd((prev) => ({ ...prev, imageUrl: fullUrl }));
      pushToast({ type: 'success', message: lang === 'ar' ? 'تم رفع الصورة بنجاح' : 'Image uploaded' });
    } catch (err) {
      pushToast({ type: 'error', message: err.message });
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleSaveVariantRow(row) {
    const draft = rowEdits[row.sku] ?? {};
    const nextPrice = draft.priceMinor !== undefined ? Math.max(0, Number(draft.priceMinor)) : row.priceMinor;
    const nextStock = draft.stock !== undefined ? Math.max(0, Number(draft.stock)) : row.stock;
    const nextNameAr = draft.nameAr !== undefined ? draft.nameAr.trim() : row.productNameAr;

    if (isApiMode) {
      try {
        await apiClient.adminBulkUpdate([{ sku: row.sku, price_minor: nextPrice, stock: nextStock }]);
        if (nextNameAr && nextNameAr !== row.productNameAr) {
          await apiClient.adminUpdateProduct(row.productId, { name_ar: nextNameAr, name_en: nextNameAr });
        }
        invalidateAllAdmin();
        pushToast({ type: 'success', message: `${row.sku} — ${lang === 'ar' ? 'تم حفظ السعر والمخزون' : 'Saved'}` });
      } catch (err) {
        pushToast({ type: 'error', message: err.message });
      }
      return;
    }

    updateDemoVariantStock(row.sku, nextStock, actor);
    pushToast({ type: 'success', message: `${row.sku} — ${t('admin.save')}` });
  }

  async function handleDuplicateProduct(productId) {
    if (!isApiMode) return;
    try {
      await apiClient.adminDuplicateProduct(productId);
      invalidateAllAdmin();
      pushToast({ type: 'success', message: lang === 'ar' ? 'تم تكرار المنتج (كمسودة)' : 'Product duplicated (draft)' });
    } catch (err) {
      pushToast({ type: 'error', message: err.message });
    }
  }

  async function confirmProductDelete() {
    if (!pendingDeleteProduct) return;
    if (isApiMode) {
      try {
        await apiClient.adminDeleteProduct(pendingDeleteProduct.id);
        invalidateAllAdmin();
        pushToast({ type: 'warning', message: lang === 'ar' ? 'تم حذف المنتج بأمان' : 'Product deleted' });
      } catch (err) {
        pushToast({ type: 'error', message: err.message });
      }
    }
    setPendingDeleteProduct(null);
  }

  async function handleStatusChange(orderId, nextStatus) {
    if (nextStatus === 'cancelled') {
      setPendingCancelOrder(orderId);
      return;
    }
    if (isApiMode) {
      try {
        await apiClient.adminUpdateOrderStatus(orderId, nextStatus);
        invalidateAllAdmin();
        pushToast({ type: 'success', message: `${orderId} → ${t(`orders.status.${nextStatus}`)}` });
      } catch (err) {
        pushToast({ type: 'error', message: err.message });
      }
      return;
    }
    updateDemoOrderStatus(orderId, nextStatus);
    recordAudit(actor, 'ORDER_STATUS', orderId, `Status changed to ${nextStatus}`);
    pushToast({ type: 'success', message: `${orderId} → ${t(`orders.status.${nextStatus}`)}` });
  }

  async function confirmOrderCancel() {
    if (!pendingCancelOrder) return;
    if (isApiMode) {
      try {
        await apiClient.adminUpdateOrderStatus(pendingCancelOrder, 'cancelled');
        invalidateAllAdmin();
      } catch (err) {
        pushToast({ type: 'error', message: err.message });
      }
    } else {
      updateDemoOrderStatus(pendingCancelOrder, 'cancelled');
      recordAudit(actor, 'ORDER_CANCEL', pendingCancelOrder, 'Order cancelled by admin');
    }
    pushToast({ type: 'warning', message: `${pendingCancelOrder} → ${t('orders.status.cancelled')}` });
    setPendingCancelOrder(null);
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    if (!newProd.nameAr.trim() || !newProd.sku.trim()) return;

    if (isApiMode) {
      try {
        await apiClient.adminCreateProduct({
          name_ar: newProd.nameAr.trim(),
          name_en: newProd.nameEn.trim() || newProd.nameAr.trim(),
          category_id: newProd.categoryId ? Number(newProd.categoryId) : undefined,
          status: 'published',
          giftable: true,
          images: newProd.imageUrl
            ? [{ src: newProd.imageUrl, alt: { ar: newProd.nameAr.trim(), en: newProd.nameEn.trim() || newProd.nameAr.trim() }, width: 600, height: 600 }]
            : [],
          variants: [
            {
              sku: newProd.sku.trim().toUpperCase(),
              label_ar: 'العبوة الأصلية',
              label_en: 'Standard',
              price_minor: Math.max(0, Math.round(Number(newProd.priceMinor))),
              stock: Math.max(0, Math.floor(Number(newProd.stock))),
            },
          ],
        });
        invalidateAllAdmin();
        setNewProd({ nameAr: '', nameEn: '', sku: '', priceMinor: '25000', stock: '10', categoryId: '', imageUrl: '' });
        pushToast({ type: 'success', message: lang === 'ar' ? 'تمت إضافة المنتج وحفظه في قاعدة البيانات!' : 'Product saved to database!' });
      } catch (err) {
        pushToast({ type: 'error', message: err.message });
      }
      return;
    }

    const slug = `${newProd.sku.trim().toLowerCase()}-${Date.now()}`;
    addDemoProduct(
      {
        id: `p-demo-${Date.now()}`,
        slug,
        vendorId: 'v1',
        brandId: 'b1',
        category: 'perfume',
        name: { ar: newProd.nameAr.trim(), en: newProd.nameEn.trim() || newProd.nameAr.trim() },
        description: { ar: 'منتج أُضيف من لوحة الإدارة.', en: 'Product added from Admin.' },
        images: [{ src: newProd.imageUrl || makeImage({ shape: 'bottle' }), alt: { ar: newProd.nameAr, en: newProd.nameEn }, width: 600, height: 600 }],
        rating: 5,
        reviewCount: 0,
        tags: ['new'],
        variants: [
          {
            sku: newProd.sku.trim().toUpperCase(),
            sizeMl: 50,
            label: { ar: '50 مل', en: '50 ml' },
            priceMinor: Math.max(0, Math.round(Number(newProd.priceMinor))),
            stock: Math.max(0, Math.floor(Number(newProd.stock))),
          },
        ],
      },
      actor
    );
    setNewProd({ nameAr: '', nameEn: '', sku: '', priceMinor: '25000', stock: '10', categoryId: '', imageUrl: '' });
    pushToast({ type: 'success', message: t('admin.addProduct') });
  }

  async function handleCreateCoupon(e) {
    e.preventDefault();
    const code = newCoupon.code.trim().toUpperCase();
    if (!code) return;
    if (isApiMode) {
      try {
        await apiClient.adminCreateCoupon({
          code,
          type: 'percent',
          value: Math.min(80, Math.max(1, Number(newCoupon.percent) || 10)),
          min_order_minor: Math.max(0, Math.round(Number(newCoupon.minOrderSar))),
          active: true,
        });
        invalidateAllAdmin();
        setNewCoupon({ code: '', percent: '15', minOrderSar: '200' });
        pushToast({ type: 'success', message: code });
      } catch (err) {
        pushToast({ type: 'error', message: err.message });
      }
      return;
    }
    addDemoCoupon(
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

  function handlePrintInvoice(order) {
    const win = window.open('', '_blank', 'width=720,height=640');
    if (!win) return;
    const rows = (order.items ?? [])
      .map(
        (it) =>
          `<tr><td>${it.sku}</td><td>${it.quantity}</td><td>${formatMoney((it.priceMinor ?? 0) * it.quantity, { currency, locale })}</td></tr>`
      )
      .join('');
    win.document.write(
      `<html dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><title>${order.id}</title><style>body{font-family:sans-serif;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ddd;padding:8px}</style></head><body><h1>${storeSettings.store_name_ar} — ${order.id}</h1><p>${order.createdAt ?? ''}</p><table><thead><tr><th>SKU</th><th>Qty</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><h3>${t('cart.total')}: ${formatMoney(order.totalMinor ?? 0, { currency, locale })}</h3></body></html>`
    );
    win.document.close();
    win.print();
  }

  async function handleCsvImport(dryRun) {
    if (isApiMode) {
      try {
        const res = await apiClient.adminImportCsv(csvText, dryRun);
        setCsvReport(res);
        if (!dryRun) invalidateAllAdmin();
        pushToast({ type: 'success', message: `${res.valid} valid / ${res.errors.length} errors` });
      } catch (err) {
        pushToast({ type: 'error', message: err.message });
      }
      return;
    }
    const lines = csvText.trim().split(/\r?\n/);
    if (lines.length < 2) {
      setCsvReport({ dry_run: dryRun, valid: 0, imported: 0, errors: [{ row: 1, message: 'No rows' }] });
      return;
    }
    const errors = [];
    let valid = 0;
    for (let i = 1; i < lines.length; i += 1) {
      const cols = lines[i].split(',');
      if (cols.length < 5 || !cols[0].trim() || !cols[2].trim() || Number.isNaN(Number(cols[3]))) {
        errors.push({ row: i + 1, message: 'Invalid row format' });
      } else {
        valid += 1;
      }
    }
    setCsvReport({ dry_run: dryRun, valid, imported: dryRun ? 0 : valid, errors });
    if (!dryRun) {
      recordAudit(actor, 'CSV_IMPORT', 'products', `Imported ${valid} rows (${errors.length} errors)`);
      pushToast({ type: 'success', message: `CSV: ${valid} imported` });
    }
  }

  function handleExportCsv() {
    if (isApiMode) {
      window.open(apiClient.adminExportCsvUrl(), '_blank');
      return;
    }
    const header = 'product,sku,price_minor,stock';
    const body = allVariants.map((v) => `"${v.productName.replace(/"/g, '""')}","${v.sku}",${v.priceMinor},${v.stock}`);
    const blob = new Blob([[header, ...body].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    document.documentElement.style.setProperty('--color-primary', storeSettings.theme_primary);
    document.documentElement.style.setProperty('--color-sale', storeSettings.theme_sale);
    if (isApiMode) {
      await apiClient.adminUpdateSettings(storeSettings);
      invalidateAllAdmin();
    } else {
      recordAudit(actor, 'SETTINGS_UPDATE', 'store_settings', storeSettings.store_name_ar);
    }
    pushToast({ type: 'success', message: t('admin.settingsSaved') });
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <h1 style={{ margin: 0 }}>{t('admin.title')}</h1>
        {!isApiMode && <Badge tone="warning">{t('common.demoBadge')}</Badge>}
      </div>

      <div className={styles.tabs} role="tablist">
        {[
          ['reports', 'admin.tabReports'],
          ['products', 'admin.tabProducts'],
          ['orders', 'admin.tabOrders'],
          ['coupons', 'admin.tabCoupons'],
          ['banners', 'admin.tabBanners'],
          ['reviews', 'admin.tabReviews'],
          ['bulk', 'admin.tabBulk'],
          ['settings', 'admin.tabSettings'],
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
            <div className={styles.kpiVal}>{isApiMode ? (apiDashboard?.kpis?.totalOrders ?? orders.length) : orders.length}</div>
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
              <Input label={lang === 'ar' ? 'السعر' : 'Price'} type="number" min="0" value={newProd.priceMinor} onChange={(e) => setNewProd({ ...newProd, priceMinor: e.target.value })} />
              <Input label={t('admin.stock')} type="number" min="0" value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} />
              {isApiMode && apiCategories.length > 0 && (
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-sm)' }}>
                  <span>{lang === 'ar' ? 'القسم' : 'Category'}</span>
                  <select
                    className={styles.select}
                    value={newProd.categoryId}
                    onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })}
                  >
                    <option value="">{lang === 'ar' ? 'اختر القسم' : 'Select category'}</option>
                    {apiCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name?.[lang] ?? c.slug}</option>
                    ))}
                  </select>
                </label>
              )}
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-sm)' }}>
                <span>{lang === 'ar' ? 'صورة المنتج' : 'Product Image'}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} disabled={uploadingImg} />
              </label>
              <Button type="submit" disabled={uploadingImg}>{t('admin.save')}</Button>
            </div>
            {newProd.imageUrl && (
              <div style={{ marginBlockStart: 'var(--space-2)' }}>
                <img src={newProd.imageUrl} alt="" style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 8, border: '1px solid var(--color-border)' }} />
              </div>
            )}
          </form>

          <div className={styles.card}>
            <div style={{ marginBlockEnd: 'var(--space-3)', maxWidth: 360 }}>
              <Input
                placeholder={t('admin.searchProducts')}
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
              />
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t('account.reviewProduct')}</th>
                  <th>{t('admin.sku')}</th>
                  <th>{lang === 'ar' ? 'السعر' : 'Price'}</th>
                  <th>{t('admin.stock')}</th>
                  <th>{t('admin.auditAction')}</th>
                </tr>
              </thead>
              <tbody>
                {allVariants.slice(0, 30).map((v) => {
                  const draft = rowEdits[v.sku] ?? {};
                  return (
                    <tr key={v.sku}>
                      <td>
                        {isApiMode ? (
                          <input
                            type="text"
                            className={styles.stockInput}
                            style={{ width: '100%', minWidth: 180 }}
                            value={draft.nameAr ?? v.productNameAr}
                            onChange={(e) =>
                              setRowEdits((prev) => ({ ...prev, [v.sku]: { ...prev[v.sku], nameAr: e.target.value } }))
                            }
                          />
                        ) : (
                          <span>{v.productName} ({v.label})</span>
                        )}
                      </td>
                      <td>{v.sku}</td>
                      <td>
                        {isApiMode ? (
                          <input
                            type="number"
                            min="0"
                            aria-label={`price-${v.sku}`}
                            className={styles.stockInput}
                            style={{ width: 96 }}
                            value={draft.priceMinor ?? v.priceMinor}
                            onChange={(e) =>
                              setRowEdits((prev) => ({ ...prev, [v.sku]: { ...prev[v.sku], priceMinor: e.target.value } }))
                            }
                          />
                        ) : (
                          formatMoney(v.priceMinor, { currency, locale })
                        )}
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          aria-label={`stock-${v.sku}`}
                          className={styles.stockInput}
                          value={draft.stock ?? v.stock}
                          onChange={(e) => {
                            if (isApiMode) {
                              setRowEdits((prev) => ({ ...prev, [v.sku]: { ...prev[v.sku], stock: e.target.value } }));
                            } else {
                              updateDemoVariantStock(v.sku, e.target.value, actor);
                            }
                          }}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {isApiMode && (
                            <>
                              <Button size="sm" onClick={() => handleSaveVariantRow(v)}>
                                {t('admin.save')}
                              </Button>
                              <Button size="sm" variant="secondary" onClick={() => handleDuplicateProduct(v.productId)}>
                                {t('admin.duplicate')}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setPendingDeleteProduct({ id: v.productId, name: v.productName })}
                              >
                                {t('account.delete')}
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
                  <td>{formatMoney(order.totalMinor ?? 0, { currency, locale })}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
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
                      <Button size="sm" variant="secondary" onClick={() => handlePrintInvoice(order)}>
                        {t('admin.printInvoice')}
                      </Button>
                    </div>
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
                    <td>{c.label?.[lang] ?? c.code}</td>
                    <td>
                      <Button
                        size="sm"
                        variant={c.active ? 'secondary' : 'primary'}
                        onClick={async () => {
                          if (isApiMode) {
                            await apiClient.adminToggleCoupon(c.id);
                            invalidateAllAdmin();
                          } else {
                            toggleDemoCoupon(c.code, actor);
                          }
                        }}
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
                  <td>{b.title?.[lang] ?? b.id}</td>
                  <td>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        if (isApiMode) {
                          await apiClient.adminToggleBanner(b.id);
                          invalidateAllAdmin();
                        } else {
                          toggleDemoBanner(b.id, actor);
                        }
                      }}
                    >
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
                  <td>{r.author ?? r.author_name} ({r.rating}★)</td>
                  <td>{r.title?.[lang] ?? ''} — {r.body?.[lang] ?? ''}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <Badge tone={r.status === 'approved' ? 'success' : 'warning'}>
                        {r.status === 'approved' ? t('admin.approved') : t('admin.hidden')}
                      </Badge>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          const next = r.status === 'approved' ? 'hidden' : 'approved';
                          if (isApiMode) {
                            await apiClient.adminModerateReview(r.id, next);
                            invalidateAllAdmin();
                          } else {
                            moderateDemoReview(r.id, next, actor);
                          }
                        }}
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

      {tab === 'bulk' && (
        <div className={styles.card}>
          <h2>{t('admin.tabBulk')}</h2>
          <textarea
            aria-label="csv-input"
            rows={6}
            style={{ width: '100%', fontFamily: 'monospace', padding: 'var(--space-3)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
            placeholder={t('admin.csvPlaceholder')}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
          />
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginBlockStart: 'var(--space-3)', flexWrap: 'wrap' }}>
            <Button variant="secondary" onClick={() => handleCsvImport(true)}>{t('admin.previewImport')}</Button>
            <Button onClick={() => handleCsvImport(false)}>{t('admin.commitImport')}</Button>
            <Button variant="ghost" onClick={handleExportCsv}>{t('admin.exportCsv')}</Button>
          </div>
          {csvReport && (
            <div style={{ marginBlockStart: 'var(--space-4)' }} data-testid="csv-report">
              <p>
                <strong>Valid:</strong> {csvReport.valid} · <strong>Imported:</strong> {csvReport.imported} · <strong>Errors:</strong> {csvReport.errors.length}
              </p>
              {csvReport.errors.length > 0 && (
                <ul style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>
                  {csvReport.errors.map((err, i) => (
                    <li key={i}>Row {err.row}: {err.message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <form className={styles.card} onSubmit={handleSaveSettings}>
          <h2>{t('admin.tabSettings')}</h2>
          <div className={styles.inlineForm}>
            <Input label={t('admin.storeNameAr')} value={storeSettings.store_name_ar} onChange={(e) => setStoreSettings({ ...storeSettings, store_name_ar: e.target.value })} />
            <Input label={t('admin.storeNameEn')} value={storeSettings.store_name_en} onChange={(e) => setStoreSettings({ ...storeSettings, store_name_en: e.target.value })} />
            <Input label={t('admin.primaryColor')} type="color" value={storeSettings.theme_primary} onChange={(e) => setStoreSettings({ ...storeSettings, theme_primary: e.target.value })} />
            <Input label={t('admin.saleColor')} type="color" value={storeSettings.theme_sale} onChange={(e) => setStoreSettings({ ...storeSettings, theme_sale: e.target.value })} />
            <Input label={t('admin.contactEmail')} type="email" value={storeSettings.contact_email} onChange={(e) => setStoreSettings({ ...storeSettings, contact_email: e.target.value })} />
            <Input label={t('admin.contactPhone')} value={storeSettings.contact_phone} onChange={(e) => setStoreSettings({ ...storeSettings, contact_phone: e.target.value })} />
          </div>

          <hr style={{ marginBlock: 'var(--space-5)', border: 0, borderTop: '1px solid var(--color-border)' }} />
          <h3>{t('admin.assistantHeading')}</h3>
          <div className={styles.inlineForm}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)' }}>
              <input
                type="checkbox"
                checked={Boolean(storeSettings.assistant_enabled)}
                onChange={(e) => setStoreSettings({ ...storeSettings, assistant_enabled: e.target.checked })}
              />
              {t('admin.assistantEnabled')}
            </label>
            <Input label={t('admin.assistantName')} value={storeSettings.assistant_name} onChange={(e) => setStoreSettings({ ...storeSettings, assistant_name: e.target.value })} />
            <Input label={t('admin.assistantWelcomeAr')} value={storeSettings.assistant_welcome_ar} onChange={(e) => setStoreSettings({ ...storeSettings, assistant_welcome_ar: e.target.value })} />
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-sm)' }}>
              <span>{t('admin.assistantTone')}</span>
              <select
                className={styles.select}
                value={storeSettings.assistant_tone}
                onChange={(e) => setStoreSettings({ ...storeSettings, assistant_tone: e.target.value })}
              >
                <option value="friendly">{t('admin.toneFriendly')}</option>
                <option value="formal">{t('admin.toneFormal')}</option>
              </select>
            </label>
            <Input
              label={t('admin.assistantDailyLimit')}
              type="number"
              min="1"
              max="500"
              value={storeSettings.assistant_daily_limit}
              onChange={(e) => setStoreSettings({ ...storeSettings, assistant_daily_limit: Number(e.target.value) })}
            />
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', alignSelf: 'center' }}>
              {t('admin.assistantUsage')}: <strong>{storeSettings.assistant_usage_count}</strong>
            </div>
          </div>
          <div style={{ marginBlockStart: 'var(--space-3)' }}>
            <Input
              label={t('admin.assistantExtra')}
              value={storeSettings.assistant_extra_instructions}
              onChange={(e) => setStoreSettings({ ...storeSettings, assistant_extra_instructions: e.target.value })}
            />
          </div>
          <div style={{ marginBlockStart: 'var(--space-4)' }}>
            <Button type="submit">{t('admin.save')}</Button>
          </div>
        </form>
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

      <ConfirmDialog
        open={Boolean(pendingDeleteProduct)}
        title={lang === 'ar' ? 'تأكيد حذف المنتج' : 'Confirm Product Delete'}
        description={
          lang === 'ar'
            ? `هل أنت متأكد من حذف المنتج «${pendingDeleteProduct?.name ?? ''}»؟ (حذف ناعم يحافظ على سجل الطلبات السابقة).`
            : `Are you sure you want to delete "${pendingDeleteProduct?.name ?? ''}"? (Soft delete preserves order history).`
        }
        onConfirm={confirmProductDelete}
        onCancel={() => setPendingDeleteProduct(null)}
      />
    </div>
  );
}
