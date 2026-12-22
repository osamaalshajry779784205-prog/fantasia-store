import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getLanguage } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { apiClient, isApiMode } from '../../api/client';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useAuthStore } from '../../store/authStore';
import { useOrderStore } from '../../store/orderStore';
import { useCartStore } from '../../store/cartStore';
import { useToastStore } from '../../store/toastStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import styles from './Account.module.css';

export default function AccountPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('orders');

  const currency = usePreferencesStore((s) => s.currency);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const addresses = useAuthStore((s) => s.addresses);
  const addAddress = useAuthStore((s) => s.addAddress);
  const removeAddress = useAuthStore((s) => s.removeAddress);
  const userReviews = useAuthStore((s) => s.userReviews);
  const addUserReview = useAuthStore((s) => s.addUserReview);
  const orders = useOrderStore((s) => s.orders);
  const addItem = useCartStore((s) => s.addItem);
  const saveForUser = useCartStore((s) => s.saveForUser);
  const pushToast = useToastStore((s) => s.push);

  const [newAddr, setNewAddr] = useState({ label: '', city: '', district: '', street: '' });
  const [newRev, setNewRev] = useState({ productName: '', title: '', body: '', rating: 5 });

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

  const { data: apiOrdersData } = useQuery({
    queryKey: ['account-orders', user?.id],
    queryFn: () => apiClient.myOrders(),
    enabled: isApiMode && Boolean(user),
  });

  const { data: apiAddressesData } = useQuery({
    queryKey: ['account-addresses', user?.id],
    queryFn: () => apiClient.listAddresses(),
    enabled: isApiMode && Boolean(user),
  });

  const rawOrders = apiOrdersData?.orders ?? apiOrdersData?.data ?? apiOrdersData;
  const rawAddresses = apiAddressesData?.addresses ?? apiAddressesData?.data ?? apiAddressesData;

  const myOrders = isApiMode
    ? (Array.isArray(rawOrders) ? rawOrders : []).map((o) => ({
        id: o.order_number ?? o.orderNumber ?? o.id,
        status: o.status,
        createdAt: o.createdAt ?? o.created_at?.slice(0, 10) ?? '',
        totalMinor: o.total_minor ?? o.totalMinor ?? 0,
        items: (o.items ?? []).map((it) => ({
          productId: it.product_id ?? it.productId,
          sku: it.sku,
          quantity: it.quantity,
        })),
      }))
    : orders.filter((o) => o.userId === user?.id);

  const myAddresses = isApiMode
    ? (Array.isArray(rawAddresses) ? rawAddresses : [])
    : addresses.filter((a) => a.userId === user?.id);

  async function handleLogout() {
    if (user?.id) saveForUser(user.id);
    if (isApiMode) {
      await apiClient.logout().catch(() => {});
    }
    logout();
    navigate('/');
  }

  async function handleAddAddress(e) {
    e.preventDefault();
    if (!newAddr.city.trim()) return;
    const payload = {
      ...newAddr,
      full_name: user?.name ?? '',
      fullName: user?.name ?? '',
      phone: user?.phone ?? '',
    };
    if (isApiMode) {
      await apiClient.createAddress(payload);
      queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
    } else {
      addAddress(payload);
    }
    setNewAddr({ label: '', city: '', district: '', street: '' });
  }

  async function handleDeleteAddress(id) {
    if (isApiMode) {
      await apiClient.deleteAddress(id);
      queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
    } else {
      removeAddress(id);
    }
  }

  function handleReorder(order) {
    for (const item of order.items) {
      addItem(item.productId, item.sku, item.quantity);
    }
    pushToast({ type: 'success', message: t('orders.reorderedToast') });
    navigate('/cart');
  }

  return (
    <div className={`container ${styles.accountWrap}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <div>
          <h1 style={{ margin: 0 }}>{t('account.title')}</h1>
          <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
            {user?.name} · {user?.email}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {user?.role === 'admin' && (
            <Link to="/admin">
              <Button variant="secondary" size="sm">Admin</Button>
            </Link>
          )}
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            {t('auth.logout')}
          </Button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        {[
          ['orders', 'account.tabOrders'],
          ['addresses', 'account.tabAddresses'],
          ['reviews', 'account.tabReviews'],
          ['profile', 'account.tabProfile'],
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

      {tab === 'profile' && (
        <div className={styles.card}>
          {!isApiMode && <Badge tone="warning">{t('common.demoBadge')}</Badge>}
          <p style={{ marginBlockStart: 'var(--space-3)' }}><strong>{t('auth.fullName')}:</strong> {user?.name}</p>
          <p><strong>{t('auth.email')}:</strong> {user?.email}</p>
          <p style={{ margin: 0 }}><strong>{t('auth.phone')}:</strong> {user?.phone || '—'}</p>
        </div>
      )}

      {tab === 'addresses' && (
        <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
          <div className={styles.grid}>
            {myAddresses.map((addr) => (
              <div key={addr.id} className={styles.card}>
                <strong>{addr.label}</strong>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBlock: 'var(--space-2)' }}>
                  {addr.city}, {addr.district}, {addr.street}
                </p>
                <Button variant="ghost" size="sm" onClick={() => handleDeleteAddress(addr.id)}>
                  {t('account.delete')}
                </Button>
              </div>
            ))}
          </div>

          <form className={styles.card} onSubmit={handleAddAddress}>
            <h2>{t('account.addAddress')}</h2>
            <div className={styles.form}>
              <Input label={t('account.addressLabel')} value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} required />
              <Input label={t('checkout.city')} value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} required />
              <Input label={t('checkout.district')} value={newAddr.district} onChange={(e) => setNewAddr({ ...newAddr, district: e.target.value })} required />
              <Input label={t('checkout.street')} value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} required />
              <Button type="submit">{t('account.saveAddress')}</Button>
            </div>
          </form>
        </div>
      )}

      {tab === 'orders' && (
        <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
          {myOrders.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)' }}>{t('account.noOrders')}</p>
          ) : (
            myOrders.map((order) => (
              <div key={order.id} className={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                  <strong>{order.id}</strong>
                  <Badge tone="primary">{t(`orders.status.${order.status}`)}</Badge>
                </div>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBlock: 'var(--space-2)' }}>
                  {order.createdAt} · {formatMoney(order.totalMinor, { currency, locale })}
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                  <Button size="sm" onClick={() => handleReorder(order)} data-testid={`reorder-${order.id}`}>
                    {t('orders.reorder')}
                  </Button>
                  <Link to={`/track?id=${encodeURIComponent(order.id)}`}>
                    <Button variant="secondary" size="sm">{t('checkout.trackThisOrder')}</Button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
          <form
            className={styles.card}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newRev.title.trim()) return;
              addUserReview({ ...newRev, author: user?.name ?? 'User' });
              setNewRev({ productName: '', title: '', body: '', rating: 5 });
              pushToast({ type: 'success', message: t('account.reviewSaved') });
            }}
          >
            <h2>{t('account.addReview')}</h2>
            <div className={styles.form}>
              <Input label={t('account.reviewProduct')} value={newRev.productName} onChange={(e) => setNewRev({ ...newRev, productName: e.target.value })} required />
              <Input label={t('account.reviewTitle')} value={newRev.title} onChange={(e) => setNewRev({ ...newRev, title: e.target.value })} required />
              <Input label={t('account.reviewBody')} value={newRev.body} onChange={(e) => setNewRev({ ...newRev, body: e.target.value })} required />
              <Button type="submit">{t('account.submitReview')}</Button>
            </div>
          </form>

          {userReviews.map((rev) => (
            <div key={rev.id} className={styles.card}>
              <strong>{rev.productName} — {rev.title}</strong>
              <p style={{ marginBlock: 'var(--space-2) 0', fontSize: 'var(--text-sm)' }}>{rev.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
