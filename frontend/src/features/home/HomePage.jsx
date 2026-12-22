import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft, ChevronRight, Zap, Sparkles, Palette, Droplets, Gift,
  ShieldCheck, Truck, Banknote, RotateCcw, LayoutGrid, Flame, Star,
  ArrowLeft, ArrowRight, Scissors, Flower2, Tag, Compass,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { banners as defaultBanners } from '../../api/demo/data/products';
import { useRecentStore } from '../../store/recentStore';
import { ProductCard } from '../../components/common/ProductCard';
import { Pagination } from '../../components/common/Pagination';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { StateBox } from '../../components/ui/StateBox';
import { Button } from '../../components/ui/Button';
import styles from './HomePage.module.css';

const CAT_ICONS = {
  perfume: Sparkles,
  makeup: Palette,
  skincare: Droplets,
  hair: Scissors,
  body: Flower2,
  gifts: Gift,
};

function ProductRail({ id, title, viewAllTo, products, brandsMap, lang, viewAllLabel, dense = false }) {
  if (!products?.length) return null;
  return (
    <section id={id} className={styles.surfaceSection} style={{ scrollMarginTop: 96 }}>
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
  const [activePromo, setActivePromo] = useState(0);
  const [promoPaused, setPromoPaused] = useState(false);
  const [promoOffsets, setPromoOffsets] = useState([0, 0, 0, 0]);
  const [newsEmail, setNewsEmail] = useState('');
  const [newsDone, setNewsDone] = useState(false);
  const [allPage, setAllPage] = useState(1);
  const allSectionRef = useRef(null);
  const HOME_PER_PAGE = 12;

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

  const { data: allProductsData } = useQuery({
    queryKey: ['home-all-products'],
    queryFn: () => apiClient.getProducts({ perPage: 48 }),
  });

  const { data: recentProducts } = useQuery({
    queryKey: ['recent-products', viewedSlugs],
    queryFn: () => apiClient.getProductsBySlugs(viewedSlugs),
    enabled: viewedSlugs.length > 0,
  });

  const bannersList = data?.banners?.length ? data.banners : defaultBanners;
  const bannersCount = bannersList.length;

  useEffect(() => {
    if (paused || bannersCount <= 1 || import.meta.env.MODE === 'test') return undefined;
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % bannersCount);
    }, 5500);
    return () => clearInterval(id);
  }, [paused, bannersCount]);

  useEffect(() => {
    if (promoPaused || import.meta.env.MODE === 'test') return undefined;
    const id = setInterval(() => {
      setActivePromo((i) => i + 1);
    }, 3000);
    return () => clearInterval(id);
  }, [promoPaused]);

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
  const banners = bannersList;
  const activeBanner = banners[slide % banners.length];
  const bannerPalette = activeBanner?.palette ?? { from: '#4a1942', to: '#78295c', accent: '#d97706' };

  return (
    <div className={`container ${styles.page}`}>
      {/* Hero Carousel + 2 Promo Tiles */}
      <div className={styles.heroGrid}>
        {activeBanner && (
          <section
            className={styles.carousel}
            style={{
              background: `linear-gradient(135deg, ${bannerPalette.from} 0%, ${bannerPalette.to} 100%)`,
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
            <div className={styles.heroBody}>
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
              {(() => {
                const pool = allProductsData?.items?.length
                  ? allProductsData.items
                  : data.featured?.length
                    ? data.featured
                    : data.bestSellers?.length
                      ? data.bestSellers
                      : data.offers ?? [];
                const heroProd =
                  slide === 0
                    ? pool.find((p) => p.category === 'perfume') ?? pool[0]
                    : slide === 1
                      ? pool.find((p) => p.category === 'makeup') ?? pool[1] ?? pool[0]
                      : pool.find((p) => p.category === 'skincare') ?? pool[2] ?? pool[0];
                if (!heroProd?.images?.[0]?.src) return null;
                return (
                  <Link to={`/p/${heroProd.slug}`} className={styles.heroVisual} aria-label={heroProd.name[lang]}>
                    <img
                      src={heroProd.images[0].src}
                      alt={heroProd.images[0].alt?.[lang] ?? heroProd.name[lang]}
                      className={styles.heroVisualImg}
                      loading="eager"
                    />
                  </Link>
                );
              })()}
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

        <div
          className={styles.promoGrid4}
          onMouseLeave={() => setPromoPaused(false)}
        >
          {[
            {
              key: 'offers',
              sectionId: 'section-offers',
              title: lang === 'ar' ? 'عروض خاصة' : 'Special Offers',
              Icon: Zap,
              accent: '#d97706',
              items: (data.offers?.length ? data.offers : allProductsData?.items ?? []).slice(0, 4),
            },
            {
              key: 'bestsellers',
              sectionId: 'section-bestsellers',
              title: lang === 'ar' ? 'الأكثر مبيعاً' : 'Best Sellers',
              Icon: Flame,
              accent: '#4a1942',
              items: (data.bestSellers?.length ? data.bestSellers : allProductsData?.items ?? []).slice(0, 4),
            },
            {
              key: 'new',
              sectionId: 'section-new',
              title: lang === 'ar' ? 'وصل حديثاً' : 'New Arrivals',
              Icon: Sparkles,
              accent: '#6b275f',
              items: (data.newArrivals?.length ? data.newArrivals : allProductsData?.items ?? []).slice(0, 4),
            },
            {
              key: 'recommended',
              sectionId: 'section-recommended',
              title: lang === 'ar' ? 'منتجات موصى بها' : 'Recommended',
              Icon: Star,
              accent: '#b45309',
              items: (data.featured?.length ? data.featured : allProductsData?.items ?? []).slice(0, 4),
            },
          ].map((card, idx) => {
            const Icon = card.Icon;
            const isActiveCard = activePromo % 4 === idx;
            const totalItems = card.items.length;
            const productIdx =
              totalItems > 0 ? ((activePromo + promoOffsets[idx]) % totalItems + totalItems) % totalItems : 0;
            const currentProd = card.items[productIdx];

            const stepCard = (delta, e) => {
              e.preventDefault();
              e.stopPropagation();
              setPromoPaused(true);
              setPromoOffsets((prev) => prev.map((v, i) => (i === idx ? v + delta : v)));
            };

            return (
              <div
                key={card.key}
                className={`${styles.promoCard4} ${isActiveCard ? styles.promoCard4Active : ''}`}
                style={{ '--promo-accent': card.accent }}
                onMouseEnter={() => {
                  setPromoPaused(true);
                  setActivePromo(idx);
                }}
                onFocus={() => {
                  setPromoPaused(true);
                  setActivePromo(idx);
                }}
                onBlur={() => setPromoPaused(false)}
              >
                {currentProd?.images?.[0]?.src && (
                  <Link
                    to={`/p/${currentProd.slug}`}
                    className={styles.promoBgLink}
                    aria-label={currentProd.name[lang]}
                  >
                    <img
                      src={currentProd.images[0].src}
                      alt={currentProd.name[lang]}
                      className={styles.promoBgImg}
                      loading="lazy"
                    />
                  </Link>
                )}

                {totalItems > 1 && (
                  <>
                    <button
                      type="button"
                      className={`${styles.promoArrow} ${styles.promoArrowPrev}`}
                      onClick={(e) => stepCard(-1, e)}
                      aria-label={t('common.prev')}
                    >
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={`${styles.promoArrow} ${styles.promoArrowNext}`}
                      onClick={(e) => stepCard(1, e)}
                      aria-label={t('common.next')}
                    >
                      <ArrowLeft size={15} aria-hidden="true" />
                    </button>
                  </>
                )}

                <div className={styles.promoOverlay}>
                  <button
                    type="button"
                    className={styles.promoBadgeBtn}
                    onClick={() => {
                      const el = document.getElementById(card.sectionId);
                      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span className={styles.promoCardTitle}>{card.title}</span>
                  </button>

                  {currentProd && (
                    <Link to={`/p/${currentProd.slug}`} className={styles.promoBottomInfo}>
                      <span className={styles.promoProdTitle}>{currentProd.name[lang]}</span>
                      {card.items.length > 1 && (
                        <span className={styles.promoDots} aria-hidden="true">
                          {card.items.map((p, dIdx) => (
                            <span
                              key={p.id}
                              className={`${styles.promoDot} ${dIdx === productIdx ? styles.promoDotOn : ''}`}
                            />
                          ))}
                        </span>
                      )}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Circular Category Icons Row */}
      <section aria-label={t('home.categoriesHeading')}>
        <div className={styles.catStrip}>
          <Link to="/" className={`${styles.catCircleItem} ${styles.catCircleActive}`} aria-current="page">
            <span className={styles.catCircle}>
              <LayoutGrid size={24} aria-hidden="true" />
            </span>
            <span>{t('nav.all')}</span>
          </Link>
          {data.categories.map((cat) => {
            const Icon = CAT_ICONS[cat.slug] ?? CAT_ICONS[cat.icon] ?? Sparkles;
            return (
              <Link key={cat.id} to={`/c/${cat.slug}`} className={styles.catCircleItem}>
                <span className={styles.catCircle}>
                  <Icon size={24} aria-hidden="true" />
                </span>
                <span>{cat.name[lang]}</span>
              </Link>
            );
          })}
          <Link to="/brands" className={styles.catCircleItem}>
            <span className={styles.catCircle}>
              <Tag size={24} aria-hidden="true" />
            </span>
            <span>{t('nav.brands')}</span>
          </Link>
          <Link to="/offers" className={styles.catCircleItem}>
            <span className={styles.catCircle}>
              <Zap size={24} aria-hidden="true" />
            </span>
            <span>{t('nav.offers')}</span>
          </Link>
          <Link to="/quiz" className={styles.catCircleItem}>
            <span className={styles.catCircle}>
              <Compass size={24} aria-hidden="true" />
            </span>
            <span>{t('nav.quiz')}</span>
          </Link>
        </div>
      </section>

      {/* Unified All Products Grid on Home / All (12 per page) */}
      {allProductsData?.items?.length > 0 && (() => {
        const allItems = allProductsData.items;
        const lastPage = Math.max(1, Math.ceil(allItems.length / HOME_PER_PAGE));
        const safePage = Math.min(allPage, lastPage);
        const start = (safePage - 1) * HOME_PER_PAGE;
        const pageItems = allItems.slice(start, start + HOME_PER_PAGE);
        return (
          <section ref={allSectionRef} id="section-all" style={{ scrollMarginTop: 150 }}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitleWrap}>
                <LayoutGrid size={20} color="var(--color-primary)" aria-hidden="true" />
                <h2 className={styles.sectionTitle}>{t('nav.all')}</h2>
              </div>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                {t('catalog.resultsCount', { count: allItems.length })}
              </span>
            </div>
            <div className={styles.denseGrid}>
              {pageItems.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  brandName={brandsMap.get(product.brandId)?.name[lang]}
                />
              ))}
            </div>
            <Pagination
              page={safePage}
              lastPage={lastPage}
              onPageChange={(nextPage) => {
                setAllPage(nextPage);
                allSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </section>
        );
      })()}

      {/* Flash Deals Strip */}
      {data.offers?.length > 0 && (
        <section id="section-offers" className={styles.flashSection} style={{ scrollMarginTop: 96 }}>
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
        id="section-recommended"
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
        id="section-bestsellers"
        title={t('home.bestSellersHeading')}
        viewAllTo="/catalog?sort=rating"
        products={data.bestSellers}
        brandsMap={brandsMap}
        lang={lang}
        viewAllLabel={t('common.viewAll')}
      />

      {/* New Arrivals Horizontal Carousel */}
      <ProductRail
        id="section-new"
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

      {/* Trust Badges (Clickable links to store policy pages) */}
      <section className={styles.trustGrid} aria-label="Store guarantees">
        {[
          { Icon: ShieldCheck, title: t('home.trustAuthentic'), sub: t('home.trustAuthenticSub'), to: '/pages/authenticity' },
          { Icon: Truck, title: t('home.trustShipping'), sub: t('home.trustShippingSub'), to: '/pages/shipping' },
          { Icon: Banknote, title: t('home.trustCod'), sub: t('home.trustCodSub'), to: '/pages/shipping' },
          { Icon: RotateCcw, title: t('home.trustReturns'), sub: t('home.trustReturnsSub'), to: '/pages/returns' },
        ].map(({ Icon, title, sub, to }) => (
          <Link key={title} to={to} className={styles.trustItem} style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className={styles.trustIcon}>
              <Icon size={20} aria-hidden="true" />
            </span>
            <div>
              <strong style={{ display: 'block', fontSize: 'var(--text-sm)' }}>{title}</strong>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{sub}</span>
            </div>
          </Link>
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
