import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { getLanguage } from '../../config/store';
import { formatMoney } from '../../lib/money';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useOrderStore } from '../../store/orderStore';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { StateBox } from '../../components/ui/StateBox';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const currency = usePreferencesStore((s) => s.currency);
  const order = useOrderStore((s) => s.getOrderById(id));

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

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
