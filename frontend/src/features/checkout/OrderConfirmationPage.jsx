import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getLanguage } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { apiClient, isApiMode } from '../../api/client';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useOrderStore } from '../../store/orderStore';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { StateBox } from '../../components/ui/StateBox';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const currency = usePreferencesStore((s) => s.currency);
  const localOrder = useOrderStore((s) => s.getOrderById(id));

  const { data: apiOrder, isLoading } = useQuery({
    queryKey: ['order-confirmation', id],
    queryFn: () => apiClient.trackOrder(id),
    enabled: isApiMode && !localOrder && Boolean(id),
    retry: false,
  });

  const rawApi = apiOrder?.order ?? apiOrder?.data ?? apiOrder;
  const order = localOrder ?? (rawApi ? {
    id: rawApi.order_number ?? rawApi.id,
    status: rawApi.status,
    totalMinor: rawApi.total_minor ?? rawApi.totalMinor ?? 0,
  } : null);

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

  if (isApiMode && isLoading) {
    return <div className="container"><p>{t('common.loading')}</p></div>;
  }

  if (!order) {
    return (
      <div className="container">
        <StateBox
          code="404"
          title={t('errors.notFoundTitle')}
          description={t('orders.notFound')}
          actions={<Link to="/"><Button>{t('common.backHome')}</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="container">
      <StateBox
        badge={<Badge tone="success">{t(`orders.status.${order.status}`)}</Badge>}
        title={t('checkout.confirmationTitle')}
        description={`${t('checkout.orderNumber')}: ${order.id} · ${t('cart.total')}: ${formatMoney(order.totalMinor, { currency, locale })}`}
        actions={
          <>
            <Link to={`/track?id=${encodeURIComponent(order.id)}`}>
              <Button>{t('checkout.trackThisOrder')}</Button>
            </Link>
            <Link to="/catalog">
              <Button variant="secondary">{t('cart.continueShopping')}</Button>
            </Link>
          </>
        }
      />
    </div>
  );
}
