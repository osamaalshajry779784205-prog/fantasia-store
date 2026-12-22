import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Menu, X, Globe, Coins, User, Heart, Package, ShoppingCart, Search, MessageCircle,
  LayoutGrid, Sparkles, Tag, Gift, Droplets, Palette, ShieldCheck, ChevronDown, Scissors, Compass,
} from 'lucide-react';
import { CURRENCIES } from '../../config/store';
import { apiClient } from '../../api/client';
import { products as catalogProducts } from '../../api/demo/data/products';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useAssistantStore } from '../../store/assistantStore';
import { SearchBox } from '../common/SearchBox';
import styles from './Header.module.css';

const CAT_LINKS = [
  { to: '/', key: 'nav.all', Icon: LayoutGrid, end: true },
  { to: '/c/perfume', key: 'nav.perfume', Icon: Sparkles },
  { to: '/c/makeup', key: 'nav.makeup', Icon: Palette },
  { to: '/c/skincare', key: 'nav.skincare', Icon: Droplets },
  { to: '/c/hair', key: 'nav.hairBody', Icon: Scissors },
  { to: '/c/gifts', key: 'nav.gifts', Icon: Gift },
  { to: '/brands', key: 'nav.brands', Icon: Tag },
  { to: '/offers', key: 'nav.offers', Icon: Tag, kind: 'deal' },
  { to: '/quiz', key: 'nav.quiz', Icon: Compass, kind: 'quiz' },
];

export function Header() {
  const { t, i18n } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  const currency = usePreferencesStore((s) => s.currency);
  const setCurrency = usePreferencesStore((s) => s.setCurrency);
  const cartCount = useCartStore((s) => s.items.reduce((sum, item) => sum + item.quantity, 0));
  const wishlistCount = useCartStore((s) => s.wishlist.length);
  const user = useAuthStore((s) => s.user);
  const toggleAssistant = useAssistantStore((s) => s.toggle);

  const isAr = i18n.language === 'ar';
  const lang = isAr ? 'ar' : 'en';

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
    staleTime: 300_000,
  });

  useEffect(() => {
    if (!drawerOpen && !megaOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setMegaOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen, megaOpen]);

  function toggleLanguage() {
    i18n.changeLanguage(isAr ? 'en' : 'ar');
  }

  return (
    <header className={styles.header}>
      {/* Tier 1: Thin utility bar */}
      <div className={styles.topBar}>
        <div className={`container ${styles.topBarInner}`}>
          <span className={styles.topMsg}>
            <ShieldCheck size={14} aria-hidden="true" />
            <span>{t('nav.topBarMsg')}</span>
          </span>

          <div className={styles.topControls}>
            <div className={styles.topSelectWrap}>
              <Coins size={14} aria-hidden="true" />
              <label htmlFor="currency-select" className="sr-only">
                {t('nav.currency')}
              </label>
              <select
                id="currency-select"
                className={styles.topSelect}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label={t('nav.currency')}
              >
                {Object.keys(CURRENCIES).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className={styles.langBtn}
              onClick={toggleLanguage}
              aria-label={t('nav.language')}
              data-testid="lang-toggle"
            >
              <Globe size={14} aria-hidden="true" />
              <span>{isAr ? 'EN' : 'ع'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2: Main bar */}
      <div className={`container ${styles.mainRow}`}>
        <button
          type="button"
          className={styles.menuBtn}
          aria-label={t('nav.menu')}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <Link to="/" className={styles.logo} aria-label={t('brand.name')}>
          <img
            src="/images/logo.png"
            alt={t('brand.name')}
            className={styles.logoImg}
            height={44}
          />
        </Link>

        <div className={styles.searchWrap}>
          <SearchBox />
        </div>

        <div className={styles.actions}>
          <Link
            to="/search"
            className={styles.actionItem}
            aria-label={t('nav.search')}
          >
            <Search size={20} aria-hidden="true" />
            <span className={styles.actionLabel}>{t('nav.search')}</span>
          </Link>

          <Link
            to="/track"
            className={styles.actionItem}
            aria-label={t('nav.orders')}
          >
            <Package size={20} aria-hidden="true" />
            <span className={styles.actionLabel}>{t('nav.orders')}</span>
          </Link>

          <Link
            to="/wishlist"
            className={`${styles.actionItem} ${styles.desktopOnly}`}
            aria-label={t('nav.wishlist')}
          >
            <Heart size={20} aria-hidden="true" />
            <span className={styles.actionLabel}>{t('nav.wishlist')}</span>
            {wishlistCount > 0 && <span className={styles.badge}>{wishlistCount}</span>}
          </Link>

          <button
            type="button"
            className={`${styles.actionItem} ${styles.desktopOnly}`}
            onClick={toggleAssistant}
            aria-label={t('assistant.openLabel')}
            data-testid="assistant-fab"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
          >
            <MessageCircle size={20} aria-hidden="true" />
            <span className={styles.actionLabel}>{t('assistant.fabText')}</span>
          </button>

          <Link to="/cart" className={styles.actionItem} aria-label={t('nav.cart')}>
            <ShoppingCart size={20} aria-hidden="true" />
            <span className={styles.actionLabel}>{t('nav.cart')}</span>
            <span className={styles.badge} data-testid="cart-count">
              {cartCount}
            </span>
          </Link>

          <Link
            to={user ? '/account' : '/login'}
            className={`${styles.actionItem} ${styles.desktopOnly}`}
            aria-label={t('nav.account')}
          >
            <User size={20} aria-hidden="true" />
            <span className={styles.actionLabel}>{user ? user.name.split(' ')[0] : t('nav.account')}</span>
          </Link>
        </div>
      </div>

      {/* Tier 3: Category bar + Mega Menu */}
      <nav
        className={styles.catBar}
        aria-label={t('nav.mainNavigation')}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className={`container ${styles.catBarInner}`}>
          <button
            type="button"
            className={styles.allCatBtn}
            aria-expanded={megaOpen}
            onClick={() => setMegaOpen((v) => !v)}
          >
            <LayoutGrid size={16} aria-hidden="true" />
            <span>{t('nav.allCategories')}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>

          <ul className={styles.catList}>
            {CAT_LINKS.map((item) => {
              const Icon = item.Icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      [
                        styles.catLink,
                        isActive ? styles.catLinkActive : '',
                        item.kind === 'deal' ? styles.dealLink : '',
                        item.kind === 'quiz' ? styles.quizLink : '',
                      ]
                        .filter(Boolean)
                        .join(' ')
                    }
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{t(item.key)}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        {megaOpen && (
          <div className={styles.megaMenu} role="region" aria-label={t('nav.allCategories')}>
            <div className={`container ${styles.megaGrid}`}>
              {(taxonomy?.categories ?? []).map((cat) => {
                const sample = catalogProducts.find((p) => p.category === cat.slug);
                return (
                  <div key={cat.id} className={styles.megaCol}>
                    {sample?.images?.[0]?.src && (
                      <img
                        src={sample.images[0].src}
                        alt=""
                        width={52}
                        height={52}
                        loading="lazy"
                        className={styles.megaThumb}
                      />
                    )}
                    <div>
                      <Link
                        to={`/c/${cat.slug}`}
                        className={styles.megaColTitle}
                        onClick={() => setMegaOpen(false)}
                      >
                        {cat.name[lang]}
                      </Link>
                      {cat.subcategories?.length > 0 && (
                        <ul className={styles.megaSubList}>
                          {cat.subcategories.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                to={`/c/${cat.slug}`}
                                onClick={() => setMegaOpen(false)}
                              >
                                {sub.name[lang]}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className={styles.drawerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.mainNavigation')}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className={styles.drawer}>
            <div className={styles.drawerHeader}>
              <strong>{t('brand.name')}</strong>
              <button
                type="button"
                className={styles.menuBtn}
                onClick={() => setDrawerOpen(false)}
                aria-label={t('nav.closeMenu')}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <ul className={styles.drawerList}>
              {CAT_LINKS.map((item) => {
                const Icon = item.Icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={styles.drawerLink}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <Icon size={16} aria-hidden="true" />
                      <span>{t(item.key)}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  to="/track"
                  className={styles.drawerLink}
                  onClick={() => setDrawerOpen(false)}
                >
                  <Package size={16} aria-hidden="true" />
                  <span>{t('nav.orders')}</span>
                </Link>
              </li>
              <li>
                <Link
                  to={user ? '/account' : '/login'}
                  className={styles.drawerLink}
                  onClick={() => setDrawerOpen(false)}
                >
                  <User size={16} aria-hidden="true" />
                  <span>{t('nav.account')}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
