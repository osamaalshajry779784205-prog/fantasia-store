import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { apiClient, isApiMode } from '../../api/client';
import { getLanguage } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useCartStore, GIFT_WRAP_FEE_MINOR } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useOrderStore } from '../../store/orderStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { StateBox } from '../../components/ui/StateBox';
import styles from './CheckoutPage.module.css';

function makeIdempotencyKey() {
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeAddressSchema(t) {
  return z.object({
    fullName: z.string().trim().min(3, t('validation.minLength', { min: 3 })),
    phone: z.string().trim().regex(/^[0-9+\-\s]{9,14}$/, t('validation.invalidPhone')),
    city: z.string().trim().min(2, t('validation.required')),
    district: z.string().trim().min(2, t('validation.required')),
    street: z.string().trim().min(4, t('validation.minLength', { min: 4 })),
  });
}

export default function CheckoutPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currency = usePreferencesStore((s) => s.currency);
  const items = useCartStore((s) => s.items);
  const giftWrap = useCartStore((s) => s.giftWrap);
  const giftMessage = useCartStore((s) => s.giftMessage);
  const couponCode = useCartStore((s) => s.couponCode);
  const couponDiscountMinor = useCartStore((s) => s.couponDiscountMinor);
  const clearCart = useCartStore((s) => s.clearCart);
  const user = useAuthStore((s) => s.user);
  const addresses = useAuthStore((s) => s.addresses);
  const createOrder = useOrderStore((s) => s.createOrder);

  const [step, setStep] = useState(0);
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [submitError, setSubmitError] = useState('');
  const idempotencyKeyRef = useRef(null);

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

  const savedAddr = user ? addresses.find((a) => a.userId === user.id) : null;

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(makeAddressSchema(t)),
    defaultValues: {
      fullName: savedAddr?.fullName ?? user?.name ?? '',
      phone: savedAddr?.phone ?? user?.phone ?? '',
      city: savedAddr?.city ?? '',
      district: savedAddr?.district ?? '',
      street: savedAddr?.street ?? '',
    },
  });

  const productIds = Array.from(new Set(items.map((i) => i.productId)));
  const { data: products, isLoading } = useQuery({
    queryKey: ['checkout-products', productIds],
    queryFn: () => apiClient.getProductsByIds(productIds),
    enabled: productIds.length > 0,
  });

  if (items.length === 0) {
    return (
      <div className="container">
        <StateBox
          title={t('cart.emptyTitle')}
          description={t('cart.emptyDesc')}
          actions={<Link to="/catalog"><Button>{t('cart.continueShopping')}</Button></Link>}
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
  const shippingMinor =
    deliveryMethod === 'express' ? 4500 : subtotalMinor >= 25000 ? 0 : 2500;
  const discountMinor = Math.min(couponDiscountMinor, subtotalMinor);
  const totalMinor = Math.max(0, subtotalMinor - discountMinor + giftWrapMinor + shippingMinor);

  const stepLabels = [
    t('checkout.stepAddress'),
    t('checkout.stepDelivery'),
    t('checkout.stepPayment'),
    t('checkout.stepReview'),
  ];

  async function handleConfirmOrder() {
    setSubmitError('');
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = makeIdempotencyKey();
    }
    const addr = getValues();

    if (isApiMode) {
      try {
        const res = await apiClient.createOrder({
          idempotency_key: idempotencyKeyRef.current,
          delivery_method: deliveryMethod,
          payment_method: 'cod',
          coupon_code: couponCode || null,
          gift_wrap: giftWrap,
          gift_message: giftMessage || null,
          address: addr,
          items: detailed.map(({ item, variant }) => ({
            sku: variant.sku,
            quantity: item.quantity,
          })),
        });
        clearCart();
        queryClient.invalidateQueries({ queryKey: ['account-orders'] });
        queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
        queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
        navigate(`/order/${res.order.id}/confirmation`);
      } catch (err) {
        setSubmitError(err.message);
      }
      return;
    }

    const order = createOrder({
      idempotencyKey: idempotencyKeyRef.current,
      userId: user?.id ?? 'guest',
      paymentMethod: 'cod',
      deliveryMethod,
      address: addr,
      items: detailed.map(({ item, product, variant }) => ({
        productId: product.id,
        sku: variant.sku,
        name: product.name,
        variantLabel: variant.label,
        priceMinor: variant.priceMinor,
        quantity: item.quantity,
      })),
      subtotalMinor,
      discountMinor,
      giftWrapMinor,
      shippingMinor,
      totalMinor,
      couponCode,
      giftMessage,
    });
    clearCart();
    navigate(`/order/${order.id}/confirmation`);
  }

  return (
    <div className={`container ${styles.page}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBlockEnd: 'var(--space-4)' }}>
        <h1 style={{ margin: 0 }}>{t('checkout.title')}</h1>
        <Badge tone="warning">{t('common.demoBadge')}</Badge>
      </div>

      <ol className={styles.steps}>
        {stepLabels.map((label, idx) => (
          <li
            key={label}
            className={[
              styles.stepItem,
              idx === step ? styles.stepActive : '',
              idx < step ? styles.stepDone : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-current={idx === step ? 'step' : undefined}
          >
            {label}
          </li>
        ))}
      </ol>

      <div className={styles.card}>
        {step === 0 && (
          <form onSubmit={handleSubmit(() => setStep(1))} noValidate>
            <div className={styles.formGrid}>
              <Input
                label={t('auth.fullName')}
                error={errors.fullName?.message}
                {...register('fullName')}
              />
              <Input
                label={t('auth.phone')}
                error={errors.phone?.message}
                {...register('phone')}
              />
              <Input
                label={t('checkout.city')}
                error={errors.city?.message}
                {...register('city')}
              />
              <Input
                label={t('checkout.district')}
                error={errors.district?.message}
                {...register('district')}
              />
              <div style={{ gridColumn: '1 / -1' }}>
                <Input
                  label={t('checkout.street')}
                  error={errors.street?.message}
                  {...register('street')}
                />
              </div>
            </div>
            <div className={styles.navRow}>
              <Link to="/cart">
                <Button variant="secondary">{t('common.prev')}</Button>
              </Link>
              <Button type="submit" data-testid="checkout-next-delivery">
                {t('common.next')}
              </Button>
            </div>
          </form>
        )}

        {step === 1 && (
          <div>
            <label
              className={`${styles.radioCard} ${deliveryMethod === 'standard' ? styles.radioActive : ''}`}
            >
              <input
                type="radio"
                name="delivery"
                checked={deliveryMethod === 'standard'}
                onChange={() => setDeliveryMethod('standard')}
              />
              <span>{t('checkout.standardDelivery')}</span>
            </label>
            <label
              className={`${styles.radioCard} ${deliveryMethod === 'express' ? styles.radioActive : ''}`}
            >
              <input
                type="radio"
                name="delivery"
                checked={deliveryMethod === 'express'}
                onChange={() => setDeliveryMethod('express')}
              />
              <span>{t('checkout.expressDelivery')}</span>
            </label>
            <div className={styles.navRow}>
              <Button variant="secondary" onClick={() => setStep(0)}>
                {t('common.prev')}
              </Button>
              <Button onClick={() => setStep(2)} data-testid="checkout-next-payment">
                {t('common.next')}
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className={`${styles.radioCard} ${styles.radioActive}`}>
              <input type="radio" name="payment" checked readOnly />
              <div>
                <strong>{t('checkout.codTitle')}</strong>
                <p style={{ margin: 'var(--space-1) 0 0', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                  {t('checkout.codDesc')}
                </p>
              </div>
            </div>
            <div className={styles.navRow}>
              <Button variant="secondary" onClick={() => setStep(1)}>
                {t('common.prev')}
              </Button>
              <Button onClick={() => setStep(3)} data-testid="checkout-next-review">
                {t('common.next')}
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2>{t('checkout.reviewHeading')}</h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
              {getValues('fullName')} · {getValues('phone')} — {getValues('city')}, {getValues('district')}, {getValues('street')}
            </p>
            {detailed.map(({ item, product, variant }) => (
              <div key={`${item.productId}-${item.sku}`} className={styles.summaryRow}>
                <span>
                  {product.name[lang]} ({variant.label[lang]}) × {item.quantity}
                </span>
                <strong>{formatMoney(variant.priceMinor * item.quantity, { currency, locale })}</strong>
              </div>
            ))}
            {giftMessage && (
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                🎁 {giftMessage}
              </p>
            )}
            <hr style={{ border: 0, borderTop: '1px solid var(--color-border)', marginBlock: 'var(--space-3)' }} />
            <div className={styles.summaryRow}>
              <span>{t('cart.shipping')}</span>
              <span>{shippingMinor === 0 ? t('cart.free') : formatMoney(shippingMinor, { currency, locale })}</span>
            </div>
            {discountMinor > 0 && (
              <div className={styles.summaryRow} style={{ color: 'var(--color-success)' }}>
                <span>{t('cart.discount')} ({couponCode})</span>
                <span>−{formatMoney(discountMinor, { currency, locale })}</span>
              </div>
            )}
            <div className={styles.summaryRow} style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>
              <span>{t('cart.total')}</span>
              <span>{formatMoney(totalMinor, { currency, locale })}</span>
            </div>

            {submitError && (
              <p role="alert" style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>
                {submitError}
              </p>
            )}

            <div className={styles.navRow}>
              <Button variant="secondary" onClick={() => setStep(2)}>
                {t('common.prev')}
              </Button>
              <Button size="lg" onClick={handleConfirmOrder} data-testid="checkout-confirm">
                {t('checkout.confirmOrder')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
