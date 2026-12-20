import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Home, LayoutGrid, Search, Heart, ShoppingCart } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import styles from './MobileBottomNav.module.css';

export function MobileBottomNav() {
  const { t } = useTranslation();
  const cartCount = useCartStore((s) => s.items.reduce((sum, item) => sum + item.quantity, 0));

  const tabs = [
    { to: '/', label: t('nav.home'), Icon: Home, end: true },
    { to: '/catalog', label: t('nav.categories'), Icon: LayoutGrid },
    { to: '/search', label: t('nav.search'), Icon: Search },
    { to: '/wishlist', label: t('nav.wishlist'), Icon: Heart },
    { to: '/cart', label: cartCount ? `${t('nav.cart')} (${cartCount})` : t('nav.cart'), Icon: ShoppingCart },
  ];

  return (
    <nav className={styles.bar} aria-label={t('nav.mobileNavigation')}>
      {tabs.map((tab) => {
        const Icon = tab.Icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
