import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react';
import { getLanguage } from '../../config/store';
import { formatMoney, discountPercent } from '../../lib/money';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useCartStore } from '../../store/cartStore';
import { useToastStore } from '../../store/toastStore';
import { Badge } from '../ui/Badge';
import styles from './ProductCard.module.css';

export function ProductCard({ product, brandName = null, layout = 'grid' }) {
  const { t, i18n } = useTranslation();
  const currency = usePreferencesStore((s) => s.currency);
  const wishlist = useCartStore((s) => s.wishlist);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const addItem = useCartStore((s) => s.addItem);
  const pushToast = useToastStore((s) => s.push);

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

  const defaultVariant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const minPrice = Math.min(...product.variants.map((v) => v.priceMinor));
  const inStock = product.variants.some((v) => v.stock > 0);
  const discount = discountPercent(defaultVariant.priceMinor, defaultVariant.compareAtMinor);
  const isWished = wishlist.includes(product.id);
  const cover = product.images[0];

  function onWishlistClick() {
    toggleWishlist(product.id);
    pushToast({
      type: 'info',
      message: isWished ? t('common.removedFromWishlist') : t('common.addedToWishlist'),
    });
  }

  function onQuickAdd() {
    if (!inStock) return;
    addItem(product.id, defaultVariant.sku, 1, defaultVariant.stock);
    pushToast({
      type: 'success',
      message: t('common.addedToCart', { name: product.name[lang] }),
    });
  }

  return (
    <article className={`${styles.card} ${layout === 'list' ? styles.listCard : ''}`}>
      <div className={styles.mediaWrap}>
        <Link to={`/p/${product.slug}`}>
          <img
            src={cover.src}
            alt={cover.alt[lang]}
            width={cover.width}
            height={cover.height}
            loading="lazy"
            className={`product-media__image ${styles.thumb}`}
          />
        </Link>

        <div className={styles.badges}>
          {!inStock && <Badge tone="danger">{t('common.outOfStock')}</Badge>}
          {inStock && discount > 0 && (
            <span className={styles.saleBadge}>{t('common.off', { percent: discount })}</span>
          )}
        </div>

        <div className={styles.quickActions}>
          <button
            type="button"
            className={`${styles.iconBtn} ${isWished ? styles.wishActive : ''}`}
            onClick={onWishlistClick}
            aria-pressed={isWished}
            aria-label={isWished ? t('common.removeFromWishlist') : t('common.addToWishlist')}
          >
            <Heart size={15} fill={isWished ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
          <Link
            to={`/p/${product.slug}`}
            className={`${styles.iconBtn} ${styles.quickViewBtn}`}
            aria-label={t('catalog.quickView')}
          >
            <Eye size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className={styles.body}>
        {brandName && <span className={styles.brand}>{brandName}</span>}

        <h3 className={styles.title}>
          <Link to={`/p/${product.slug}`} className={`spacing-style ${styles.titleLink}`}>
            {product.name[lang]}
          </Link>
        </h3>

        <div className={styles.ratingRow} aria-label={`${product.rating} / 5`}>
          <Star size={13} className={styles.starIcon} aria-hidden="true" />
          <strong>{product.rating.toFixed(1)}</strong>
          <span>({product.reviewCount})</span>
        </div>

        <div className={styles.priceRow}>
          <span className={`price ${styles.priceValue}`}>
            {formatMoney(minPrice, { currency, locale })}
          </span>
          {defaultVariant.compareAtMinor && (
            <span className={styles.compareAt}>
              {formatMoney(defaultVariant.compareAtMinor, { currency, locale })}
            </span>
          )}
        </div>

        <button
          type="button"
          className={styles.addBtn}
          disabled={!inStock}
          onClick={onQuickAdd}
        >
          <ShoppingCart size={14} aria-hidden="true" />
          <span>{inStock ? t('common.addToCart') : t('common.outOfStock')}</span>
        </button>
      </div>
    </article>
  );
}
