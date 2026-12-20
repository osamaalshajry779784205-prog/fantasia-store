import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft, ChevronRight, Zap, Sparkles, Palette, Droplets, Gift,
  ShieldCheck, Truck, Banknote, RotateCcw,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useRecentStore } from '../../store/recentStore';
import { ProductCard } from '../../components/common/ProductCard';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { StateBox } from '../../components/ui/StateBox';
import { Button } from '../../components/ui/Button';
import styles from './HomePage.module.css';

const CAT_ICONS = {
  perfume: Sparkles,
  makeup: Palette,
  skincare: Droplets,
  hair: Droplets,
  body: Droplets,
  gifts: Gift,
};

function ProductRail({ title, viewAllTo, products, brandsMap, lang, viewAllLabel, dense = false }) {
  if (!products?.length) return null;
  return (
    <section className={styles.surfaceSection}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        {viewAllTo && (
          <Link to={viewAllTo} className={styles.sectionLink}>
            {viewAllLabel}
          </Link>
        )}
      </div>
      <div className={dense ? styles.denseGrid : styles.rail}>
        {products.slice(0, dense ? 5 : 8).map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            brandName={brandsMap.get(product.brandId)?.name[lang]}
          />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [newsEmail, setNewsEmail] = useState('');
  const [newsDone, setNewsDone] = useState(false);

  const viewedSlugs = useRecentStore((s) => s.viewedSlugs);
  const lang = i18n.language === 'en' ? 'en' : 'ar';

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['home'],
    queryFn: () => apiClient.getHomeData(),
  });

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
  });

  const { data: recentProducts } = useQuery({
    queryKey: ['recent-products', viewedSlugs],
    queryFn: () => apiClient.getProductsBySlugs(viewedSlugs),
    enabled: viewedSlugs.length > 0,
  });

  const bannersCount = data?.banners?.length ?? 0;

  useEffect(() => {
    if (paused || bannersCount <= 1 || import.meta.env.MODE === 'test') return undefined;
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % bannersCount);
    }, 5500);
    return () => clearInterval(id);
  }, [paused, bannersCount]);

  if (isLoading) return <PageSkeleton />;

  if (isError) {
    return (
      <div className="container">
        <StateBox
          title={t('errors.genericTitle')}
          description={t('errors.genericDesc')}
          actions={<Button onClick={() => refetch()}>{t('common.retry')}</Button>}
        />
      </div>
    );
  }

  const brandsMap = new Map((taxonomy?.brands ?? data.brands).map((b) => [b.id, b]));
  const banners = data.banners ?? [];
  const activeBanner = banners[slide % banners.length];

  return (
    <div className={`container ${styles.page}`}>
      {/* Hero Carousel + 2 Promo Tiles */}
      <div className={styles.heroGrid}>
        {activeBanner && (
          <section
            className={styles.carousel}
            style={{
              background: `linear-gradient(135deg, ${activeBanner.palette.from} 0%, ${activeBanner.palette.to} 100%)`,
            }}
            aria-roledescription="carousel"
            aria-label={t('brand.name')}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') setSlide((s) => (s + 1) % banners.length);
              if (e.key === 'ArrowLeft') setSlide((s) => (s - 1 + banners.length) % banners.length);
            }}
            tabIndex={0}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <span className={styles.kicker}>{t('home.heroKicker')}</span>
              <h1 className={styles.heroTitle}>{activeBanner.title[lang]}</h1>
              <p className={styles.heroDesc}>{activeBanner.subtitle[lang]}</p>
              <div className={styles.heroActions}>
                <Link to={activeBanner.to} className={styles.ctaLight}>
                  {activeBanner.cta[lang]}
                </Link>
                <Link to="/quiz" className={styles.ctaOutline}>
                  {t('home.heroSecondaryCta')}
                </Link>
              </div>
            </div>

            {banners.length > 1 && (
              <div className={styles.carouselControls}>
                <button
                  type="button"
                  className={styles.slideBtn}
                  aria-label={t('common.prev')}
                  onClick={() => setSlide((s) => (s - 1 + banners.length) % banners.length)}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
                {banners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`${idx + 1} / ${banners.length}`}
                    aria-current={idx === slide ? 'true' : undefined}
                    className={`${styles.dotBtn} ${idx === slide ? styles.dotActive : ''}`}
                    onClick={() => setSlide(idx)}
                  />
                ))}
                <button
                  type="button"
                  className={styles.slideBtn}
                  aria-label={t('common.next')}
                  onClick={() => setSlide((s) => (s + 1) % banners.length)}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        )}

        <div className={styles.promoStack}>
          <Link to="/c/perfume" className={styles.promoTile}>
            <div>
              <Sparkles size={22} color="var(--color-primary)" aria-hidden="true" />
              <h2 className={styles.promoTitle}>{t('home.promo1Title')}</h2>
              <p className={styles.promoSub}>{t('home.promo1Sub')}</p>
            </div>
            <span className={styles.sectionLink}>{t('common.viewAll')}</span>
          </Link>

          <Link to="/quiz" className={styles.promoTile}>
            <div>
              <Zap size={22} color="var(--color-sale)" aria-hidden="true" />
              <h2 className={styles.promoTitle}>{t('home.promo2Title')}</h2>
              <p className={styles.promoSub}>{t('home.promo2Sub')}</p>
            </div>
            <span className={styles.sectionLink}>{t('nav.quiz')}</span>
          </Link>
        </div>
      </div>

      {/* Circular Category Icons Row */}
      <section aria-label={t('home.categoriesHeading')}>
        <div className={styles.catStrip}>
          {data.categories.map((cat) => {
            const Icon = CAT_ICONS[cat.icon] ?? Sparkles;
            return (
              <Link key={cat.id} to={`/c/${cat.slug}`} className={styles.catCircleItem}>
                <span className={styles.catCircle}>
                  <Icon size={24} aria-hidden="true" />
                </span>
                <span>{cat.name[lang]}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Flash Deals Strip */}
      {data.offers?.length > 0 && (
        <section className={styles.flashSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleWrap}>
              <Zap size={20} color="var(--color-sale)" aria-hidden="true" />
              <h2 className={styles.sectionTitle}>{t('home.flashDeals')}</h2>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                {t('home.offersHeading')}
              </span>
            </div>
            <Link to="/offers" className={styles.sectionLink}>
              {t('common.viewAll')}
            </Link>
          </div>
          <div className={styles.denseGrid}>
            {data.offers.slice(0, 5).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                brandName={brandsMap.get(product.brandId)?.name[lang]}
              />
            ))}
          </div>
        </section>
      )}

      {/* Featured / Recommended (Dense 5-col grid) */}
      <ProductRail
        title={t('home.featuredHeading')}
        viewAllTo="/catalog"
        products={data.featured}
        brandsMap={brandsMap}
        lang={lang}
        viewAllLabel={t('common.viewAll')}
        dense
      />

      {/* Best Sellers Horizontal Carousel */}
      <ProductRail
        title={t('home.bestSellersHeading')}
        viewAllTo="/catalog?sort=rating"
        products={data.bestSellers}
        brandsMap={brandsMap}
        lang={lang}
        viewAllLabel={t('common.viewAll')}
      />

      {/* New Arrivals Horizontal Carousel */}
      <ProductRail
        title={t('home.newArrivalsHeading')}
        viewAllTo="/catalog?sort=newest"
        products={data.newArrivals}
        brandsMap={brandsMap}
        lang={lang}
        viewAllLabel={t('common.viewAll')}
      />

      {/* Recently Viewed Carousel */}
      {recentProducts && recentProducts.length > 0 && (
        <ProductRail
          title={t('home.recentlyViewedHeading')}
          products={recentProducts}
          brandsMap={brandsMap}
          lang={lang}
          viewAllLabel={t('common.viewAll')}
        />
      )}

      {/* Popular Brands Strip */}
      <section className={styles.surfaceSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t('home.brandsHeading')}</h2>
          <Link to="/brands" className={styles.sectionLink}>
            {t('common.viewAll')}
          </Link>
        </div>
        <div className={styles.brandGrid}>
          {data.brands.map((b) => (
            <Link
              key={b.id}
              to={`/brands/${b.slug}`}
              className={styles.brandCard}
              style={{ borderBlockStartColor: b.color }}
            >
              <div>{b.name[lang]}</div>
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 500 }}>
                {b.origin[lang]}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust Badges */}
      <section className={styles.trustGrid} aria-label="Store guarantees">
        {[
          { Icon: ShieldCheck, title: t('home.trustAuthentic'), sub: t('home.trustAuthenticSub') },
          { Icon: Truck, title: t('home.trustShipping'), sub: t('home.trustShippingSub') },
          { Icon: Banknote, title: t('home.trustCod'), sub: t('home.trustCodSub') },
          { Icon: RotateCcw, title: t('home.trustReturns'), sub: t('home.trustReturnsSub') },
        ].map(({ Icon, title, sub }) => (
          <div key={title} className={styles.trustItem}>
            <span className={styles.trustIcon}>
              <Icon size={20} aria-hidden="true" />
            </span>
            <div>
              <strong style={{ display: 'block', fontSize: 'var(--text-sm)' }}>{title}</strong>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{sub}</span>
            </div>
          </div>
        ))}
      </section>

      {/* Newsletter */}
      <section className={styles.newsletter}>
        <div>
          <h2 style={{ color: '#ffffff', margin: '0 0 4px', fontSize: 'var(--text-xl)' }}>
            {t('home.newsletterTitle')}
          </h2>
          <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: '#e9dfea' }}>
            {t('home.newsletterDesc')}
          </p>
        </div>
        {newsDone ? (
          <strong role="status">{t('home.newsletterDone')}</strong>
        ) : (
          <form
            className={styles.newsletterForm}
            onSubmit={(e) => {
              e.preventDefault();
              if (newsEmail.trim()) setNewsDone(true);
            }}
          >
            <input
              type="email"
              required
              className={styles.newsletterInput}
              placeholder={t('home.newsletterPlaceholder')}
              aria-label={t('home.newsletterPlaceholder')}
              value={newsEmail}
              onChange={(e) => setNewsEmail(e.target.value)}
            />
            <button type="submit" className={styles.newsletterBtn}>
              {t('home.newsletterBtn')}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
