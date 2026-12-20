import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ShoppingCart, Heart, Truck, RotateCcw, ShieldCheck, Gift, Star, SlidersHorizontal,
  Sparkles, Flower2, Users, Clock, Wind, Calendar, Sun, Droplets, Leaf, FlaskConical,
  BookOpen, PackageCheck, Target, MessageSquare,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { getLanguage } from '../../config/store';
import { formatMoney, discountPercent } from '../../lib/money';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useCartStore } from '../../store/cartStore';
import { useRecentStore } from '../../store/recentStore';
import { useToastStore } from '../../store/toastStore';
import { ProductCard } from '../../components/common/ProductCard';
import { FiltersSidebar } from '../../components/common/FiltersSidebar';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { StateBox } from '../../components/ui/StateBox';
import styles from './ProductPage.module.css';

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const currency = usePreferencesStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);
  const wishlist = useCartStore((s) => s.wishlist);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const recordView = useRecentStore((s) => s.recordView);
  const pushToast = useToastStore((s) => s.push);

  const [selectedSku, setSelectedSku] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState('details');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  function handleFilterJump(key, value) {
    if (!value) return;
    setFilterSheetOpen(false);
    const params = new URLSearchParams();
    if (key !== 'category' && data?.product?.category) {
      params.set('category', data.product.category);
    }
    params.set(key, String(value));
    navigate(`/catalog?${params.toString()}`);
  }

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = getLanguage(lang).locale;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => apiClient.getProductBySlug(slug),
    enabled: Boolean(slug),
  });

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
  });

  useEffect(() => {
    if (data?.product) {
      recordView(data.product.slug);
      document.title = `${data.product.name[lang]} | ${t('brand.name')}`;
    }
  }, [data, lang, recordView, t]);

  if (isLoading) return <PageSkeleton />;

  if (isError) {
    return (
      <div className="container">
        <StateBox
          code={error?.status === 404 ? '404' : undefined}
          title={error?.status === 404 ? t('errors.notFoundTitle') : t('errors.genericTitle')}
          description={error?.status === 404 ? t('errors.notFoundDesc') : t('errors.genericDesc')}
          actions={
            <Link to="/catalog">
              <Button>{t('nav.catalog')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { product, brand, reviews, related, completeTheLook } = data;
  const notesDict = taxonomy?.notes ?? {};
  const brandsMap = new Map((taxonomy?.brands ?? []).map((b) => [b.id, b]));

  const variant =
    product.variants.find((v) => v.sku === selectedSku) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0];

  const isWished = wishlist.includes(product.id);
  const discount = discountPercent(variant.priceMinor, variant.compareAtMinor);
  const mainImg = product.images[activeImage] ?? product.images[0];

  function handleAddToCart() {
    if (variant.stock <= 0) return;
    addItem(product.id, variant.sku, 1, variant.stock);
    pushToast({
      type: 'success',
      message: t('common.addedToCart', { name: product.name[lang] }),
    });
  }

  function handleWishlist() {
    toggleWishlist(product.id);
    pushToast({
      type: 'info',
      message: isWished ? t('common.removedFromWishlist') : t('common.addedToWishlist'),
    });
  }

  const specTiles = product.perfume
    ? [
        { Icon: Sparkles, label: t('product.concentration'), value: product.perfume.concentration },
        { Icon: Flower2, label: t('product.family'), value: t(`attributes.family.${product.perfume.family}`) },
        { Icon: Users, label: t('product.gender'), value: t(`attributes.gender.${product.perfume.gender}`) },
        { Icon: Clock, label: t('product.longevity'), value: t(`attributes.longevity.${product.perfume.longevity}`) },
        { Icon: Wind, label: t('product.sillage'), value: t(`attributes.sillage.${product.perfume.sillage}`) },
        {
          Icon: Sun,
          label: t('product.seasons'),
          value: product.perfume.seasons.map((s) => t(`attributes.season.${s}`)).join(' · '),
        },
        {
          Icon: Calendar,
          label: t('product.occasions'),
          value: product.perfume.occasions.map((o) => t(`attributes.occasion.${o}`)).join(' · '),
        },
      ]
    : product.cosmetic
      ? [
          {
            Icon: Droplets,
            label: t('product.skinTypes'),
            value: product.cosmetic.skinTypes.map((s) => t(`attributes.skin.${s}`)).join(' · '),
          },
          ...(product.cosmetic.concerns?.length
            ? [
                {
                  Icon: Target,
                  label: t('product.concerns'),
                  value: product.cosmetic.concerns.map((c) => t(`attributes.concern.${c}`)).join(' · '),
                },
              ]
            : []),
          {
            Icon: Leaf,
            label: t('product.crueltyFree'),
            value: product.cosmetic.vegan ? `${t('product.vegan')} · ${t('product.crueltyFree')}` : t('product.crueltyFree'),
          },
          {
            Icon: PackageCheck,
            label: t('product.sku'),
            value: t('product.batchInfo', {
              batch: product.cosmetic.batch,
              months: product.cosmetic.expiryMonths,
            }),
          },
        ]
      : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name[lang],
    description: product.description[lang],
    sku: variant.sku,
    brand: brand ? { '@type': 'Brand', name: brand.name[lang] } : undefined,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'YER',
      price: String(variant.priceMinor),
      availability:
        variant.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className={`container ${styles.page}`}>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link to="/">{t('nav.home')}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/c/${product.category}`}>{product.category}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name[lang]}</span>
      </nav>

      <div className={styles.mobileFilterBar}>
        <Button variant="secondary" size="sm" onClick={() => setFilterSheetOpen(true)}>
          <SlidersHorizontal size={14} aria-hidden="true" />
          <span>{t('catalog.filters')}</span>
        </Button>
      </div>

      <div className={styles.pageLayout}>
        <aside className={styles.filtersCol} aria-label={t('catalog.filters')}>
          <FiltersSidebar
            filters={{ category: product.category, brand: brand?.slug ?? '' }}
            categories={taxonomy?.categories ?? []}
            brands={taxonomy?.brands ?? []}
            hideCategory
            onChange={handleFilterJump}
          />
        </aside>

        <div>
          {/* Sticky Top Image + Scrollable Details Underneath */}
          <div className={styles.productStage}>
            <div className={styles.galleryCard}>
              <div className={styles.mainImgWrap}>
                <img
                  src={mainImg.src}
                  alt={mainImg.alt[lang]}
                  width={mainImg.width}
                  height={mainImg.height}
                  className={`product-media__image ${styles.galleryMain}`}
                />
                <button
                  type="button"
                  className={`${styles.wishOverlay} ${isWished ? styles.wishOverlayActive : ''}`}
                  onClick={handleWishlist}
                  aria-pressed={isWished}
                  aria-label={isWished ? t('common.removeFromWishlist') : t('common.addToWishlist')}
                >
                  <Heart size={20} fill={isWished ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
              </div>

              {product.images.length > 1 && (
                <div className={styles.thumbs}>
                  {product.images.map((im, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`${styles.thumbBtn} ${idx === activeImage ? styles.thumbActive : ''}`}
                      onClick={() => setActiveImage(idx)}
                      aria-label={im.alt[lang]}
                    >
                      <img src={im.src} alt="" width={62} height={62} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.scrollContent}>
              <div className={styles.buyBox}>
              {brand && (
                <Link to={`/brands/${brand.slug}`} className={styles.brandLink}>
                  {brand.name[lang]}
                </Link>
              )}
              <h1 className="spacing-style" style={{ margin: 0, fontSize: 'var(--text-2xl)' }}>
                {product.name[lang]}
              </h1>

              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center', fontSize: 'var(--text-sm)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Star size={15} color="var(--color-star)" fill="var(--color-star)" aria-hidden="true" />
                  <strong>{product.rating.toFixed(1)}</strong> ({product.reviewCount})
                </span>
                <Badge tone={variant.stock > 0 ? (variant.stock <= 5 ? 'warning' : 'success') : 'danger'}>
                  {variant.stock <= 0
                    ? t('common.outOfStock')
                    : variant.stock <= 5
                      ? t('common.lowStock', { count: variant.stock })
                      : t('common.inStock')}
                </Badge>
                <Badge tone="neutral">{t('product.sku')}: {variant.sku}</Badge>
              </div>

              <div className={styles.priceBlock}>
                <span className={`price ${styles.priceValue}`} data-testid="product-price">
                  {formatMoney(variant.priceMinor, { currency, locale })}
                </span>
                {variant.compareAtMinor && (
                  <span className={styles.compareAt}>
                    {formatMoney(variant.compareAtMinor, { currency, locale })}
                  </span>
                )}
                {discount > 0 && <Badge tone="warning">{t('common.off', { percent: discount })}</Badge>}
              </div>

              <div>
                <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBlockEnd: 'var(--space-2)' }}>
                  {t('product.selectVariant')}
                </div>
                <div className={styles.variants} role="radiogroup" aria-label={t('product.selectVariant')}>
                  {product.variants.map((v) => {
                    const isSelected = v.sku === variant.sku;
                    return (
                      <button
                        key={v.sku}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={[
                          styles.variantBtn,
                          isSelected ? styles.variantActive : '',
                          v.stock <= 0 ? styles.variantOut : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => setSelectedSku(v.sku)}
                      >
                        {v.shade && (
                          <span className={styles.swatchDot} style={{ backgroundColor: v.shade.hex }} />
                        )}
                        <span>{v.label[lang]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                size="lg"
                fullWidth
                disabled={variant.stock <= 0}
                onClick={handleAddToCart}
                data-testid="add-to-cart"
              >
                <ShoppingCart size={18} aria-hidden="true" />
                <span>{variant.stock > 0 ? t('common.addToCart') : t('common.outOfStock')}</span>
              </Button>

              <ul className={styles.policyList}>
                <li className={styles.policyItem}>
                  <ShieldCheck size={16} color="var(--color-success)" aria-hidden="true" />
                  <span>{product.authenticity[lang]}</span>
                </li>
                <li className={styles.policyItem}>
                  <Truck size={16} color="var(--color-primary)" aria-hidden="true" />
                  <span>{t('product.shippingNote')}</span>
                </li>
                <li className={styles.policyItem}>
                  <RotateCcw size={16} color="var(--color-primary)" aria-hidden="true" />
                  <span>{t('product.returnNote')}</span>
                </li>
                {product.giftable && (
                  <li className={styles.policyItem}>
                    <Gift size={16} color="var(--color-accent)" aria-hidden="true" />
                    <span>{t('product.giftNote')}</span>
                  </li>
                )}
              </ul>
              </div>

              {/* Directly Underneath: Clean Description & Modern Icon Specifications */}
              <section className={styles.specsCard}>
            <p className={styles.descText}>{product.description[lang]}</p>
            <div className={styles.specCardsGrid}>
              {specTiles.map(({ Icon, label, value }) => (
                <div key={label} className={styles.specTile}>
                  <span className={styles.specIconBox}>
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span className={styles.specLabel}>{label}</span>
                    <span className={styles.specVal}>{value}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Tabs: Notes Pyramid / Ingredients & How to use / Reviews */}
          <section className={styles.tabsPanel}>
            <div className={styles.tabBar} role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'details'}
                className={`${styles.tabBtn} ${activeTab === 'details' ? styles.tabActive : ''}`}
                onClick={() => setActiveTab('details')}
              >
                {product.perfume ? <Sparkles size={15} aria-hidden="true" /> : <FlaskConical size={15} aria-hidden="true" />}
                <span>{product.perfume ? t('product.notesPyramid') : t('product.ingredients')}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reviews'}
                className={`${styles.tabBtn} ${activeTab === 'reviews' ? styles.tabActive : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                <MessageSquare size={15} aria-hidden="true" />
                <span>{t('product.reviewsHeading', { count: reviews.length })}</span>
              </button>
            </div>

            {activeTab === 'details' && product.perfume && (
              <div>
                <h2>{t('product.notesPyramid')}</h2>
                <div className={styles.pyramid}>
                  {(['top', 'middle', 'base']).map((tier) => (
                    <div key={tier} className={styles.tier}>
                      <h3 className={styles.tierTitle}>
                        <Sparkles size={13} aria-hidden="true" />
                        <span>{t(`product.${tier}Notes`)}</span>
                      </h3>
                      <div className={styles.notePills}>
                        {product.perfume.notes[tier].map((n) => (
                          <Badge key={n} tone="primary">
                            {notesDict[n]?.[lang] ?? n}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'details' && product.cosmetic && (
              <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
                <div className={styles.specTile}>
                  <span className={styles.specIconBox}>
                    <FlaskConical size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span className={styles.specLabel}>{t('product.ingredients')}</span>
                    <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>{product.cosmetic.ingredients[lang]}</p>
                  </div>
                </div>
                <div className={styles.specTile}>
                  <span className={styles.specIconBox}>
                    <BookOpen size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span className={styles.specLabel}>{t('product.howToUse')}</span>
                    <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>{product.cosmetic.howToUse[lang]}</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                {reviews.length === 0 ? (
                  <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>{t('product.noReviews')}</p>
                ) : (
                  reviews.map((r) => (
                    <article key={r.id} className={styles.reviewCard}>
                      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
                        <strong>{r.author}</strong>
                        <span style={{ color: 'var(--color-star)' }}>{'★'.repeat(r.rating)}</span>
                        {r.verified && <Badge tone="success">{t('product.verifiedPurchase')}</Badge>}
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                          {r.createdAt}
                        </span>
                      </div>
                      <h3 style={{ fontSize: 'var(--text-base)', marginBlock: 'var(--space-2) var(--space-1)' }}>
                        {r.title[lang]}
                      </h3>
                      <p style={{ margin: 0 }}>{r.body[lang]}</p>
                    </article>
                  ))
                )}
              </div>
            )}
          </section>
            </div>
          </div>

          {related.length > 0 && (
            <section style={{ marginBlockEnd: 'var(--space-8)' }}>
              <h2>{t('product.relatedHeading')}</h2>
              <div className={styles.relatedGrid}>
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} brandName={brandsMap.get(p.brandId)?.name[lang]} />
                ))}
              </div>
            </section>
          )}

          {completeTheLook.length > 0 && (
            <section>
              <h2>{t('product.completeLookHeading')}</h2>
              <div className={styles.relatedGrid}>
                {completeTheLook.map((p) => (
                  <ProductCard key={p.id} product={p} brandName={brandsMap.get(p.brandId)?.name[lang]} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {filterSheetOpen && (
        <div
          className={styles.sheetBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={t('catalog.filters')}
          onClick={(e) => {
            if (e.target === e.currentTarget) setFilterSheetOpen(false);
          }}
        >
          <div className={styles.sheet}>
            <div className={styles.sheetHeader}>
              <strong>{t('catalog.filters')}</strong>
              <Button variant="ghost" size="sm" onClick={() => setFilterSheetOpen(false)}>
                {t('common.close')}
              </Button>
            </div>
            <FiltersSidebar
              filters={{ category: product.category, brand: brand?.slug ?? '' }}
              categories={taxonomy?.categories ?? []}
              brands={taxonomy?.brands ?? []}
              hideCategory
              onChange={handleFilterJump}
            />
          </div>
        </div>
      )}
    </div>
  );
}
