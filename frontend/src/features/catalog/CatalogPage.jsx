import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal, LayoutGrid, List, X, Sparkles, Palette, Droplets, Gift, Scissors, Flower2, Tag, Zap, Compass } from 'lucide-react';
import { apiClient } from '../../api/client';
import { ProductCard } from '../../components/common/ProductCard';
import { FiltersSidebar } from '../../components/common/FiltersSidebar';
import { Pagination } from '../../components/common/Pagination';
import { Button } from '../../components/ui/Button';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { StateBox } from '../../components/ui/StateBox';
import styles from './CatalogPage.module.css';

const FILTER_KEYS = [
  'q', 'category', 'brand', 'family', 'gender', 'concentration',
  'notes', 'skin', 'concern', 'vegan', 'size', 'minPrice', 'maxPrice',
  'rating', 'inStock',
];

const CAT_ICONS = {
  perfume: Sparkles,
  makeup: Palette,
  skincare: Droplets,
  hair: Scissors,
  body: Flower2,
  gifts: Gift,
};

export default function CatalogPage({ presetTag = null, presetCategory = null }) {
  const { t, i18n } = useTranslation();
  const params = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    if (!sheetOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  const lang = i18n.language === 'en' ? 'en' : 'ar';

  const routeCategory = presetCategory ?? params.category ?? null;
  const routeBrand = params.slug ?? null;

  const filters = {
    q: searchParams.get('q') ?? '',
    category: routeCategory ?? searchParams.get('category') ?? '',
    brand: routeBrand ?? searchParams.get('brand') ?? '',
    family: searchParams.get('family') ?? '',
    gender: searchParams.get('gender') ?? '',
    concentration: searchParams.get('concentration') ?? '',
    notes: searchParams.get('notes') ?? '',
    skin: searchParams.get('skin') ?? '',
    concern: searchParams.get('concern') ?? '',
    vegan: searchParams.get('vegan') ?? '',
    size: searchParams.get('size') ?? '',
    minPrice: searchParams.get('minPrice') ?? '',
    maxPrice: searchParams.get('maxPrice') ?? '',
    rating: searchParams.get('rating') ?? '',
    inStock: searchParams.get('inStock') ?? '',
    sort: searchParams.get('sort') ?? '',
    page: Number(searchParams.get('page') ?? 1),
    tag: presetTag ?? searchParams.get('tag') ?? '',
    perPage: 12,
  };

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => apiClient.getProducts(filters),
  });

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === false || value == null) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
    if (key === 'page' && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function clearAll() {
    const next = new URLSearchParams();
    if (filters.sort) next.set('sort', filters.sort);
    setSearchParams(next);
  }

  const brands = taxonomy?.brands ?? [];
  const categories = taxonomy?.categories ?? [];
  const brandsMap = new Map(brands.map((b) => [b.id, b]));

  const activeCategoryObj = categories.find((c) => c.slug === filters.category);
  const activeBrandObj = brands.find((b) => b.slug === filters.brand);
  const pageTitle = presetTag === 'offer'
    ? t('nav.offers')
    : activeBrandObj
      ? activeBrandObj.name[lang]
      : activeCategoryObj
        ? activeCategoryObj.name[lang]
        : t('catalog.title');

  const activeChips = FILTER_KEYS.filter((k) => {
    if (k === 'category' && routeCategory) return false;
    if (k === 'brand' && routeBrand) return false;
    return Boolean(searchParams.get(k));
  }).map((k) => ({ key: k, value: searchParams.get(k) }));

  return (
    <div className={`container ${styles.page}`}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link to="/">{t('nav.home')}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{pageTitle}</span>
      </nav>

      {/* Persistent Category Icons Strip with Blue Active Highlight */}
      <nav className={styles.catStrip} aria-label={t('home.categoriesHeading')}>
        <Link
          to="/"
          className={`${styles.catCircleItem} ${!filters.category && !presetTag ? styles.catCircleActive : ''}`}
          aria-current={!filters.category && !presetTag ? 'page' : undefined}
        >
          <span className={styles.catCircle}>
            <LayoutGrid size={22} aria-hidden="true" />
          </span>
          <span>{t('nav.all')}</span>
        </Link>
        {(taxonomy?.categories ?? []).map((cat) => {
          const Icon = CAT_ICONS[cat.slug] ?? CAT_ICONS[cat.icon] ?? Sparkles;
          const isSelected = filters.category === cat.slug;
          return (
            <Link
              key={cat.id}
              to={`/c/${cat.slug}`}
              className={`${styles.catCircleItem} ${isSelected ? styles.catCircleActive : ''}`}
              aria-current={isSelected ? 'page' : undefined}
            >
              <span className={styles.catCircle}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <span>{cat.name[lang]}</span>
            </Link>
          );
        })}
        <Link to="/brands" className={styles.catCircleItem}>
          <span className={styles.catCircle}>
            <Tag size={22} aria-hidden="true" />
          </span>
          <span>{t('nav.brands')}</span>
        </Link>
        <Link
          to="/offers"
          className={`${styles.catCircleItem} ${presetTag === 'offer' ? styles.catCircleActive : ''}`}
          aria-current={presetTag === 'offer' ? 'page' : undefined}
        >
          <span className={styles.catCircle}>
            <Zap size={22} aria-hidden="true" />
          </span>
          <span>{t('nav.offers')}</span>
        </Link>
        <Link to="/quiz" className={styles.catCircleItem}>
          <span className={styles.catCircle}>
            <Compass size={22} aria-hidden="true" />
          </span>
          <span>{t('nav.quiz')}</span>
        </Link>
      </nav>

      <div className={styles.topBar}>
        <div className={styles.titleWrap}>
          <h1 style={{ margin: 0, fontSize: 'var(--text-xl)' }}>{pageTitle}</h1>
          {data && (
            <span className={styles.count} data-testid="results-count">
              {t('catalog.resultsCount', { count: data.meta.total })}
            </span>
          )}
        </div>

        <div className={styles.controls}>
          <Button
            variant="secondary"
            size="sm"
            className={styles.mobileFilterBtn}
            onClick={() => setSheetOpen(true)}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span>
              {t('catalog.filters')} {activeChips.length > 0 ? `(${activeChips.length})` : ''}
            </span>
          </Button>

          <label htmlFor="catalog-sort" className="sr-only">
            {t('catalog.sortLabel')}
          </label>
          <select
            id="catalog-sort"
            className={styles.sortSelect}
            value={filters.sort}
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <option value="">{t('catalog.sortDefault')}</option>
            <option value="newest">{t('catalog.sortNewest')}</option>
            <option value="price_asc">{t('catalog.sortPriceAsc')}</option>
            <option value="price_desc">{t('catalog.sortPriceDesc')}</option>
            <option value="rating">{t('catalog.sortRating')}</option>
          </select>

          <div className={styles.viewToggle} role="group" aria-label="View mode">
            <button
              type="button"
              className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
              aria-label={t('catalog.viewGrid')}
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
              aria-label={t('catalog.viewList')}
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
            >
              <List size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className={styles.chips} aria-label={t('catalog.filters')}>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className={styles.chip}
              onClick={() => updateParam(chip.key, '')}
            >
              <span>{chip.key}: {chip.value}</span>
              <X size={12} aria-hidden="true" />
            </button>
          ))}
          <Button variant="ghost" size="sm" onClick={clearAll}>
            {t('catalog.clearAll')}
          </Button>
        </div>
      )}

      <div className={styles.layout}>
        <div>
          {isLoading && <PageSkeleton />}
          {isError && (
            <StateBox
              title={t('errors.genericTitle')}
              description={t('errors.genericDesc')}
              actions={<Button onClick={() => refetch()}>{t('common.retry')}</Button>}
            />
          )}
          {!isLoading && !isError && data && data.items.length === 0 && (
            <StateBox
              title={t('catalog.emptyTitle')}
              description={t('catalog.emptyDesc')}
              actions={<Button onClick={clearAll}>{t('catalog.clearAll')}</Button>}
            />
          )}
          {!isLoading && !isError && data && data.items.length > 0 && (
            <>
              <div className={viewMode === 'list' ? styles.listGrid : styles.grid}>
                {data.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    brandName={brandsMap.get(product.brandId)?.name[lang]}
                    layout={viewMode}
                  />
                ))}
              </div>

              <Pagination
                page={data.meta.page}
                lastPage={data.meta.lastPage}
                onPageChange={(nextPage) => updateParam('page', nextPage)}
              />
            </>
          )}
        </div>
      </div>

      {sheetOpen && (
        <div
          className={styles.sheetBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={t('catalog.filters')}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheetOpen(false);
          }}
        >
          <div className={styles.sheet}>
            <div className={styles.sheetHeader}>
              <strong>{t('catalog.filters')}</strong>
              <Button variant="ghost" size="sm" onClick={() => setSheetOpen(false)}>
                {t('common.close')}
              </Button>
            </div>
            <FiltersSidebar
              filters={filters}
              categories={categories}
              brands={brands}
              hideCategory={Boolean(routeCategory)}
              hideBrand={Boolean(routeBrand)}
              hasActiveFilters={activeChips.length > 0}
              onChange={updateParam}
              onClear={clearAll}
            />
            <div style={{ marginBlockStart: 'var(--space-4)' }}>
              <Button fullWidth onClick={() => setSheetOpen(false)}>
                {t('catalog.applyFilters')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
