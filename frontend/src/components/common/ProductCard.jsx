import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Heart, ShoppingCart, Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { apiClient } from '../../api/client';
import { getLanguage } from '../../config/store';
import { formatMoney, discountPercent } from '../../lib/money';
import { runAsyncWithCallback } from '../../lib/asyncCallback';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useCartStore } from '../../store/cartStore';
import { useToastStore } from '../../store/toastStore';
import { Badge } from '../ui/Badge';
import styles from './ProductCard.module.css';

const CATEGORY_LABELS = {
  perfume: { ar: 'عطور', en: 'Perfumes' },
  makeup: { ar: 'مكياج', en: 'Makeup' },
  skincare: { ar: 'العناية بالبشرة', en: 'Skincare' },
  hair: { ar: 'العناية بالشعر', en: 'Haircare' },
  body: { ar: 'العناية بالجسم', en: 'Body' },
  gifts: { ar: 'هدايا', en: 'Gifts' },
};

export const ProductCard = memo(function ProductCard({ product, brandName = null, layout = 'grid' }) {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const currency = usePreferencesStore((s) => s.currency);
  const wishlist = useCartStore((s) => s.wishlist);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const addItem = useCartStore((s) => s.addItem);
  const pushToast = useToastStore((s) => s.push);

  const [imgIdx, setImgIdx] = useState(0);
  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

  const defaultVariant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const minPrice = Math.min(...product.variants.map((v) => v.priceMinor));
  const inStock = product.variants.some((v) => v.stock > 0);
  const discount = discountPercent(defaultVariant.priceMinor, defaultVariant.compareAtMinor);
  const isWished = wishlist.includes(product.id);
  const images = product.images?.length ? product.images : [];
  const hasMultipleImages = images.length > 1;
  const cover = images[imgIdx % Math.max(1, images.length)] ?? product.images[0];
  const categoryLabel =
    CATEGORY_LABELS[product.category]?.[lang] ?? brandName ?? (lang === 'ar' ? 'منتجات' : 'Products');

  const prefetchProduct = useCallback(async () => {
    await runAsyncWithCallback(async () => {
      await queryClient.prefetchQuery({
        queryKey: ['product', product.slug],
        queryFn: async () => await apiClient.getProductBySlug(product.slug),
        staleTime: 60_000,
      });
    });
  }, [product.slug, queryClient]);

  const handleMouseEnter = useCallback(() => {
    prefetchProduct();
    if (!hasMultipleImages) return;
    setImgIdx(1);
  }, [hasMultipleImages, prefetchProduct]);

  const handleMouseLeave = useCallback(() => {
    setImgIdx(0);
  }, []);

  // Touch devices have no hover: when the card scrolls into view, play ONE attention-grabbing
  // nudge (move to the 2nd image, then back) so the buyer notices the image arrows.
  const cardRef = useRef(null);
  useEffect(() => {
    if (!hasMultipleImages || import.meta.env.MODE === 'test') return undefined;
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    if (!window.matchMedia('(hover: none)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    let t1;
    let t2;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        t1 = setTimeout(() => setImgIdx(1), 500);
        t2 = setTimeout(() => setImgIdx(0), 2200);
      },
      { threshold: 0.6 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [hasMultipleImages]);

  const stepImage = useCallback(
    (delta, e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!hasMultipleImages) return;
      setImgIdx((prev) => (prev + delta + images.length) % images.length);
    },
    [hasMultipleImages, images.length]
  );

  const onWishlistClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleWishlist(product.id);
      pushToast({
        type: 'info',
        message: isWished ? t('common.removedFromWishlist') : t('common.addedToWishlist'),
      });
    },
    [isWished, product.id, pushToast, t, toggleWishlist]
  );

  const onQuickAdd = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!inStock) return;
      addItem(product.id, defaultVariant.sku, 1, defaultVariant.stock);
      pushToast({
        type: 'success',
        message: t('common.addedToCart', { name: product.name[lang] }),
      });
    },
    [addItem, defaultVariant.sku, defaultVariant.stock, inStock, lang, product.id, product.name, pushToast, t]
  );

  return (
    <article
      ref={cardRef}
      className={`${styles.card} ${layout === 'list' ? styles.listCard : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={prefetchProduct}
    >
      <div className={styles.mediaWrap}>
        <Link to={`/p/${product.slug}`} className={styles.mediaLink} aria-label={product.name[lang]}>
          <img
            src={cover.src}
            alt={cover.alt[lang]}
            width={cover.width}
            height={cover.height}
            loading="lazy"
            decoding="async"
            className={`product-media__image ${styles.thumb}`}
          />
        </Link>

        <div className={styles.badges}>
          {!inStock && <Badge tone="danger">{t('common.outOfStock')}</Badge>}
          {inStock && discount > 0 && (
            <span className={styles.saleBadge}>-{discount}%</span>
          )}
        </div>

        <button
          type="button"
          className={`${styles.wishBtn} ${isWished ? styles.wishActive : ''}`}
          onClick={onWishlistClick}
          aria-pressed={isWished}
          aria-label={isWished ? t('common.removeFromWishlist') : t('common.addToWishlist')}
        >
          <Heart size={18} fill={isWished ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>

        {hasMultipleImages && (
          <>
            <button
              type="button"
              className={`${styles.imgArrow} ${styles.imgArrowPrev}`}
              onClick={(e) => stepImage(-1, e)}
              aria-label={t('common.prev')}
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${styles.imgArrow} ${styles.imgArrowNext}`}
              onClick={(e) => stepImage(1, e)}
              aria-label={t('common.next')}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <div className={styles.imgDots} aria-hidden="true">
              {images.map((im, idx) => (
                <span
                  key={`${im.src}-${idx}`}
                  className={`${styles.imgDot} ${idx === imgIdx ? styles.imgDotActive : ''}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.metaRow}>
          <span className={styles.categoryLabel}>{categoryLabel}</span>
          <div className={styles.ratingRow} aria-label={`${product.rating} / 5`}>
            <Star size={14} className={styles.starIcon} aria-hidden="true" />
            <strong>{product.rating.toFixed(1)}</strong>
          </div>
        </div>

        <h3 className={styles.title}>
          <Link to={`/p/${product.slug}`} className={`spacing-style ${styles.titleLink}`}>
            {product.name[lang]}
          </Link>
        </h3>

        <div className={styles.footerRow}>
          <Link to={`/p/${product.slug}`} className={styles.priceLink}>
            {defaultVariant.compareAtMinor && (
              <span className={styles.compareAt}>
                {formatMoney(defaultVariant.compareAtMinor, { currency, locale })}
              </span>
            )}
            <span className={`price ${styles.priceValue}`}>
              {formatMoney(minPrice, { currency, locale })}
            </span>
          </Link>

          <button
            type="button"
            className={styles.cartIconBtn}
            disabled={!inStock}
            onClick={onQuickAdd}
            aria-label={inStock ? t('common.addToCart') : t('common.outOfStock')}
            title={inStock ? t('common.addToCart') : t('common.outOfStock')}
          >
            <ShoppingCart size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
});
