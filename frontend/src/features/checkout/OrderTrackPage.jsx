import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getLanguage } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { apiClient, isApiMode } from '../../api/client';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useOrderStore } from '../../store/orderStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import styles from './CheckoutPage.module.css';

const STEPS = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered'];

function normalizeOrder(raw) {
  if (!raw) return null;
  return {
    id: raw.order_number ?? raw.id,
    status: raw.status,
    totalMinor: raw.total_minor ?? raw.totalMinor ?? 0,
    items: (raw.items ?? []).map((it) => ({
      sku: it.sku,
      quantity: it.quantity,
      priceMinor: it.unit_price_minor ?? it.priceMinor ?? 0,
      name: typeof it.name === 'object' ? it.name : { ar: it.product_name ?? it.sku, en: it.product_name ?? it.sku },
      variantLabel: typeof it.variantLabel === 'object' ? it.variantLabel : { ar: it.variant_label ?? it.sku, en: it.variant_label ?? it.sku },
    })),
  };
}

export default function OrderTrackPage() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') ?? '';
  const [input, setInput] = useState(initialId);

  const currency = usePreferencesStore((s) => s.currency);
  const getOrderById = useOrderStore((s) => s.getOrderById);
  const { data: apiOrder, isLoading } = useQuery({
    queryKey: ['track-order', initialId],
    queryFn: () => apiClient.trackOrder(initialId),
    enabled: isApiMode && Boolean(initialId),
    retry: false,
  });

  const order = initialId
    ? isApiMode
      ? normalizeOrder(apiOrder?.order ?? apiOrder?.data ?? apiOrder)
      : getOrderById(initialId)
    : null;

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

  function onSubmit(e) {
    e.preventDefault();
    const clean = input.trim();
    setSearchParams(clean ? { id: clean } : {});
  }

  const currentIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className={`container ${styles.page}`}>
      <h1>{t('orders.trackTitle')}</h1>
      <form
        onSubmit={onSubmit}
        style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-end', marginBlockEnd: 'var(--space-6)' }}
      >
        <div style={{ flex: 1 }}>
          <Input
            label={t('checkout.orderNumber')}
            placeholder={t('orders.trackPlaceholder')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <Button type="submit">{t('orders.trackBtn')}</Button>
      </form>

      {isApiMode && isLoading && <p>{t('common.loading')}</p>}

      {initialId && !isLoading && !order && (
        <p role="alert" style={{ color: 'var(--color-danger)' }}>
          {t('orders.notFound')}
        </p>
      )}

      {order && (
        <div className={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            <strong>{order.id}</strong>
            <Badge tone="primary">{t(`orders.status.${order.status}`)}</Badge>
          </div>

          <ol className={styles.timeline}>
            {STEPS.map((st, idx) => (
              <li
                key={st}
                className={`${styles.timelineItem} ${idx <= currentIdx ? styles.timelineDone : ''}`}
              >
                {t(`orders.status.${st}`)}
              </li>
            ))}
          </ol>

          {order.items.map((it) => (
            <div key={it.sku} className={styles.summaryRow}>
              <span>{it.name[lang]} ({it.variantLabel[lang]}) × {it.quantity}</span>
              <strong>{formatMoney(it.priceMinor * it.quantity, { currency, locale })}</strong>
            </div>
          ))}
          <div className={styles.summaryRow} style={{ fontWeight: 700, borderTop: '1px solid var(--color-border)', marginBlockStart: 'var(--space-2)' }}>
            <span>{t('cart.total')}</span>
            <span>{formatMoney(order.totalMinor, { currency, locale })}</span>
          </div>
        </div>
      )}
    </div>
  );
}
