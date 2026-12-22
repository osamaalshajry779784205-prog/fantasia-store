import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Banknote, RotateCcw } from 'lucide-react';
import { apiClient } from '../../api/client';
import { getLanguage } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useCartStore, GIFT_WRAP_FEE_MINOR } from '../../store/cartStore';
import { useToastStore } from '../../store/toastStore';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { StateBox } from '../../components/ui/StateBox';
import styles from './CartPage.module.css';

export default function CartPage() {
  const { t, i18n } = useTranslation();
  const currency = usePreferencesStore((s) => s.currency);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const giftWrap = useCartStore((s) => s.giftWrap);
  const giftMessage = useCartStore((s) => s.giftMessage);
  const setGiftOptions = useCartStore((s) => s.setGiftOptions);
  const couponCode = useCartStore((s) => s.couponCode);
  const couponDiscountMinor = useCartStore((s) => s.couponDiscountMinor);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);
  const pushToast = useToastStore((s) => s.push);

  const [codeInput, setCodeInput] = useState(couponCode);
  const [couponError, setCouponError] = useState('');

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

  const productIds = Array.from(new Set(items.map((i) => i.productId)));
  const { data: products, isLoading } = useQuery({
    queryKey: ['cart-products', productIds],
    queryFn: () => apiClient.getProductsByIds(productIds),
    enabled: productIds.length > 0,
  });

  if (items.length === 0) {
    return (
      <div className="container">
        <StateBox
          title={t('cart.emptyTitle')}
          description={t('cart.emptyDesc')}
          actions={
            <Link to="/catalog">
              <Button>{t('cart.continueShopping')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (isLoading) return <PageSkeleton />;

  const productMap = new Map((products ?? []).map((p) => [p.id, p]));
  const detailed = items
    .map((item) => {
      const product = productMap.get(item.productId);
      if (!product) return null;
      const variant = product.variants.find((v) => v.sku === item.sku) ?? product.variants[0];
      return { item, product, variant };
    })
    .filter(Boolean);

  const subtotalMinor = detailed.reduce(
    (sum, row) => sum + row.variant.priceMinor * row.item.quantity,
    0
  );
  const giftWrapMinor = giftWrap ? GIFT_WRAP_FEE_MINOR : 0;
  const shippingMinor = subtotalMinor >= 25000 ? 0 : 2500;
  const discountMinor = Math.min(couponDiscountMinor, subtotalMinor);
  const totalMinor = Math.max(0, subtotalMinor - discountMinor + giftWrapMinor + shippingMinor);

  async function handleApplyCoupon(e) {
    e.preventDefault();
    setCouponError('');
    const res = await apiClient.validateCoupon(codeInput, subtotalMinor);
    if (!res.valid) {
      clearCoupon();
      if (res.reason === 'MIN_ORDER_NOT_MET') {
        setCouponError(
          t('cart.couponMinOrder', {
            min: formatMoney(res.minOrderMinor, { currency, locale }),
          })
        );
      } else {
        setCouponError(t('cart.couponInvalid'));
      }
      return;
    }
    setCoupon(res.coupon.code, res.discountMinor);
    pushToast({ type: 'success', message: t('cart.couponApplied', { code: res.coupon.code }) });
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1>{t('cart.title')}</h1>

      <div className={styles.layout}>
        <div className={styles.itemsCard}>
          {detailed.map(({ item, product, variant }) => (
            <div key={`${item.productId}-${item.sku}`} className={styles.itemRow}>
              <Link to={`/p/${product.slug}`}>
                <img
                  src={product.images[0].src}
                  alt={product.images[0].alt[lang]}
                  width={80}
                  height={80}
                  className={styles.thumb}
                />
              </Link>
              <div className={styles.itemMeta}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
                  <Link to={`/p/${product.slug}`} style={{ fontWeight: 700 }}>
                    {product.name[lang]}
                  </Link>
                  <strong>
                    {formatMoney(variant.priceMinor * item.quantity, { currency, locale })}
                  </strong>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  {variant.label[lang]} · {variant.sku}
                </div>
                <div className={styles.qtyRow}>
                  <div className={styles.qtyControls} aria-label={t('cart.quantity')}>
                    <button
                      type="button"
                      className={styles.qtyBtn}
                      aria-label="-"
                      onClick={() => updateQuantity(item.productId, item.sku, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span className={styles.qtyVal} data-testid={`qty-${item.sku}`}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className={styles.qtyBtn}
                      aria-label="+"
                      disabled={item.quantity >= variant.stock}
                      onClick={() => updateQuantity(item.productId, item.sku, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item.productId, item.sku)}
                  >
                    {t('cart.remove')}
                  </Button>
                </div>
              </div>
            </div>
          ))}

          <div className={styles.giftBox}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={giftWrap}
                onChange={(e) => setGiftOptions({ giftWrap: e.target.checked })}
              />
              <span>🎁 {t('cart.giftWrap')}</span>
            </label>
            <label>
              <span style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, marginBlockEnd: 4 }}>
                {t('cart.giftMessageLabel')}
              </span>
              <textarea
                className={styles.textarea}
                maxLength={200}
                placeholder={t('cart.giftMessagePlaceholder')}
                value={giftMessage}
                onChange={(e) => setGiftOptions({ giftMessage: e.target.value })}
              />
            </label>
          </div>
        </div>

        <aside className={styles.summaryCard}>
          <h2>{t('cart.summary')}</h2>

          <form className={styles.couponForm} onSubmit={handleApplyCoupon}>
            <label htmlFor="coupon-code" className="sr-only">
              {t('cart.couponLabel')}
            </label>
            <input
              id="coupon-code"
              className={styles.couponInput}
              placeholder={t('cart.couponPlaceholder')}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />
            <Button type="submit" size="sm">
              {t('cart.applyCoupon')}
            </Button>
          </form>

          {couponError && (
            <p role="alert" style={{ color: 'var(--color-danger)', fontSize: 'var(--text-xs)', marginBlockEnd: 'var(--space-3)' }}>
              {couponError}
            </p>
          )}

          {couponCode && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBlockEnd: 'var(--space-3)' }}>
              <Badge tone="success">{couponCode}</Badge>
              <Button variant="ghost" size="sm" onClick={() => { clearCoupon(); setCodeInput(''); }}>
                {t('cart.removeCoupon')}
              </Button>
            </div>
          )}

          <div className={styles.line}>
            <span>{t('cart.subtotal')}</span>
            <span>{formatMoney(subtotalMinor, { currency, locale })}</span>
          </div>
          {discountMinor > 0 && (
            <div className={styles.line} style={{ color: 'var(--color-success)' }}>
              <span>{t('cart.discount')}</span>
              <span>−{formatMoney(discountMinor, { currency, locale })}</span>
            </div>
          )}
          {giftWrapMinor > 0 && (
            <div className={styles.line}>
              <span>{t('cart.giftWrapFee')}</span>
              <span>{formatMoney(giftWrapMinor, { currency, locale })}</span>
            </div>
          )}
          <div className={styles.line}>
            <span>{t('cart.shipping')}</span>
            <span>
              {shippingMinor === 0 ? t('cart.free') : formatMoney(shippingMinor, { currency, locale })}
            </span>
          </div>
          <div className={`${styles.line} ${styles.totalLine}`}>
            <span>{t('cart.total')}</span>
            <span data-testid="cart-total">{formatMoney(totalMinor, { currency, locale })}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBlockStart: 'var(--space-4)' }}>
            <Link to="/checkout">
              <Button fullWidth size="lg">
                {t('cart.proceedCheckout')}
              </Button>
            </Link>
            <Link to="/catalog">
              <Button fullWidth variant="secondary">
                {t('cart.continueShopping')}
              </Button>
            </Link>
          </div>

          <ul className={styles.trustList}>
            <li className={styles.trustItem}>
              <ShieldCheck size={15} color="var(--color-success)" aria-hidden="true" />
              <span>{t('home.trustAuthentic')} — {t('home.trustAuthenticSub')}</span>
            </li>
            <li className={styles.trustItem}>
              <Banknote size={15} color="var(--color-primary)" aria-hidden="true" />
              <span>{t('home.trustCod')} — {t('home.trustCodSub')}</span>
            </li>
            <li className={styles.trustItem}>
              <RotateCcw size={15} color="var(--color-primary)" aria-hidden="true" />
              <span>{t('home.trustReturns')} — {t('home.trustReturnsSub')}</span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
