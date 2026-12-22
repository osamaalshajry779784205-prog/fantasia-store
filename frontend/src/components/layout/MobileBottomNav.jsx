import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, Heart, ShoppingCart, User, MessageCircle } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useAssistantStore } from '../../store/assistantStore';
import styles from './MobileBottomNav.module.css';

export function MobileBottomNav() {
  const { t } = useTranslation();
  const cartCount = useCartStore((s) => s.items.reduce((sum, item) => sum + item.quantity, 0));
  const user = useAuthStore((s) => s.user);
  const toggleAssistant = useAssistantStore((s) => s.toggle);

  return (
    <nav className={styles.bar} aria-label={t('nav.mobileNavigation')}>
      <NavLink
        to="/"
        end
        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
      >
        <LayoutGrid size={18} aria-hidden="true" />
        <span>{t('nav.all')}</span>
      </NavLink>

      <NavLink
        to="/wishlist"
        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
      >
        <Heart size={18} aria-hidden="true" />
        <span>{t('nav.wishlist')}</span>
      </NavLink>

      <button
        type="button"
        className={styles.item}
        onClick={toggleAssistant}
        aria-label={t('assistant.openLabel')}
        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>{t('nav.all') === 'الكل' ? 'المساعد' : 'Assistant'}</span>
      </button>

      <NavLink
        to="/cart"
        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
      >
        <ShoppingCart size={18} aria-hidden="true" />
        <span>{cartCount ? `${t('nav.cart')} (${cartCount})` : t('nav.cart')}</span>
      </NavLink>

      <NavLink
        to={user ? '/account' : '/login'}
        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
      >
        <User size={18} aria-hidden="true" />
        <span>{t('nav.account')}</span>
      </NavLink>
    </nav>
  );
}
