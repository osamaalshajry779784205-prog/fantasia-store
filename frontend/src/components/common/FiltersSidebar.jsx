import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Star } from 'lucide-react';
import { products as catalogProducts } from '../../api/demo/data/products';
import styles from './FiltersSidebar.module.css';

const FAMILIES = ['oriental', 'woody', 'floral', 'fresh', 'citrus', 'musky'];
const GENDERS = ['women', 'men', 'unisex'];
const CONCENTRATIONS = ['Parfum', 'EDP', 'EDT', 'EDC'];
const SKINS = ['sensitive', 'dry', 'oily', 'combination', 'normal'];
const CONCERNS = ['dryness', 'redness', 'acne', 'pores', 'dullness', 'pigmentation'];

export function FiltersSidebar({
  filters = {},
  categories = [],
  brands = [],
  hideCategory = false,
  hideBrand = false,
  hasActiveFilters = false,
  onChange,
  onClear,
  className = '',
}) {
  const { t, i18n } = useTranslation();
  const [brandQuery, setBrandQuery] = useState('');
  const [showAllBrands, setShowAllBrands] = useState(false);

  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const activeCat = filters.category || '';

  // Category-aware brand filtering: show only brands that belong to the active category
  const categoryBrandIds = activeCat
    ? new Set(catalogProducts.filter((p) => p.category === activeCat).map((p) => p.brandId))
    : null;

  const scopedBrands = categoryBrandIds
    ? brands.filter((b) => categoryBrandIds.has(b.id))
    : brands;

  const filteredBrands = scopedBrands.filter((b) =>
    `${b.name.ar} ${b.name.en}`.toLowerCase().includes(brandQuery.trim().toLowerCase())
  );
  const visibleBrands = showAllBrands ? filteredBrands : filteredBrands.slice(0, 5);

  const showPerfumeFilters = !activeCat || activeCat === 'perfume' || activeCat === 'gifts';
  const showCosmeticFilters =
    !activeCat || ['makeup', 'skincare', 'hair', 'body'].includes(activeCat);

  return (
    <div className={`${styles.sidebar} ${className}`}>
      <div className={styles.sidebarHeader}>
        <strong>{t('catalog.filters')}</strong>
        {hasActiveFilters && onClear && (
          <button type="button" className={styles.showMoreBtn} onClick={onClear}>
            {t('catalog.clearAll')}
          </button>
        )}
      </div>

      {!hideCategory && categories.length > 0 && (
        <details className={styles.filterGroup} open>
          <summary className={styles.filterSummary}>{t('catalog.filterCategory')}</summary>
          <div className={styles.filterBody}>
            {categories.map((c) => (
              <label key={c.id} className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={activeCat === c.slug}
                  onChange={(e) => onChange('category', e.target.checked ? c.slug : '')}
                />
                <span>{c.name[lang]}</span>
              </label>
            ))}
          </div>
        </details>
      )}

      {!hideBrand && scopedBrands.length > 0 && (
        <details className={styles.filterGroup} open>
          <summary className={styles.filterSummary}>{t('catalog.filterBrand')}</summary>
          <div className={styles.filterBody}>
            {scopedBrands.length > 3 && (
              <input
                type="search"
                className={styles.brandSearch}
                placeholder={t('catalog.searchBrands')}
                aria-label={t('catalog.searchBrands')}
                value={brandQuery}
                onChange={(e) => setBrandQuery(e.target.value)}
              />
            )}
            {visibleBrands.map((b) => (
              <label key={b.id} className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={filters.brand === b.slug}
                  onChange={(e) => onChange('brand', e.target.checked ? b.slug : '')}
                />
                <span>{b.name[lang]}</span>
              </label>
            ))}
            {filteredBrands.length > 5 && (
              <button
                type="button"
                className={styles.showMoreBtn}
                onClick={() => setShowAllBrands((v) => !v)}
              >
                {showAllBrands ? t('catalog.showLess') : t('catalog.showMore')}
              </button>
            )}
          </div>
        </details>
      )}

      <details className={styles.filterGroup} open>
        <summary className={styles.filterSummary}>{t('catalog.filterPrice')}</summary>
        <div className={styles.filterBody}>
          <input
            type="range"
            min="0"
            max="100000"
            step="500"
            className={styles.priceRange}
            aria-label={t('catalog.maxPrice')}
            value={filters.maxPrice || 100000}
            onChange={(e) => onChange('maxPrice', e.target.value === '100000' ? '' : e.target.value)}
          />
          <div className={styles.priceInputs}>
            <input
              type="number"
              min="0"
              className={styles.priceInput}
              placeholder={t('catalog.minPrice')}
              aria-label={t('catalog.minPrice')}
              value={filters.minPrice ?? ''}
              onChange={(e) => onChange('minPrice', e.target.value)}
            />
            <input
              type="number"
              min="0"
              className={styles.priceInput}
              placeholder={t('catalog.maxPrice')}
              aria-label={t('catalog.maxPrice')}
              value={filters.maxPrice ?? ''}
              onChange={(e) => onChange('maxPrice', e.target.value)}
            />
          </div>
        </div>
      </details>

      <details className={styles.filterGroup} open>
        <summary className={styles.filterSummary}>{t('catalog.filterRating')}</summary>
        <div className={styles.filterBody}>
          {[4.5, 4, 3].map((r) => {
            const active = String(filters.rating ?? '') === String(r);
            return (
              <button
                key={r}
                type="button"
                className={`${styles.ratingBtn} ${active ? styles.ratingBtnActive : ''}`}
                onClick={() => onChange('rating', active ? '' : r)}
              >
                <Star size={13} color="var(--color-star)" fill="var(--color-star)" aria-hidden="true" />
                <span>{t('catalog.ratingAndUp', { r })}</span>
              </button>
            );
          })}
        </div>
      </details>

      {showPerfumeFilters && (
        <>
          <details className={styles.filterGroup} open={activeCat === 'perfume'}>
            <summary className={styles.filterSummary}>{t('catalog.filterConcentration')}</summary>
            <div className={styles.filterBody}>
              {CONCENTRATIONS.map((c) => (
                <label key={c} className={styles.checkLabel}>
                  <input
                    type="checkbox"
                    checked={filters.concentration === c}
                    onChange={(e) => onChange('concentration', e.target.checked ? c : '')}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </details>

          <details className={styles.filterGroup} open={activeCat === 'perfume'}>
            <summary className={styles.filterSummary}>{t('catalog.filterFamily')}</summary>
            <div className={styles.filterBody}>
              {FAMILIES.map((f) => (
                <label key={f} className={styles.checkLabel}>
                  <input
                    type="checkbox"
                    checked={filters.family === f}
                    onChange={(e) => onChange('family', e.target.checked ? f : '')}
                  />
                  <span>{t(`attributes.family.${f}`)}</span>
                </label>
              ))}
            </div>
          </details>

          <details className={styles.filterGroup} open={activeCat === 'perfume'}>
            <summary className={styles.filterSummary}>{t('catalog.filterGender')}</summary>
            <div className={styles.filterBody}>
              {GENDERS.map((g) => (
                <label key={g} className={styles.checkLabel}>
                  <input
                    type="checkbox"
                    checked={filters.gender === g}
                    onChange={(e) => onChange('gender', e.target.checked ? g : '')}
                  />
                  <span>{t(`attributes.gender.${g}`)}</span>
                </label>
              ))}
            </div>
          </details>
        </>
      )}

      {showCosmeticFilters && (
        <>
          <details className={styles.filterGroup} open={activeCat === 'skincare'}>
            <summary className={styles.filterSummary}>{t('catalog.filterSkin')}</summary>
            <div className={styles.filterBody}>
              {SKINS.map((s) => (
                <label key={s} className={styles.checkLabel}>
                  <input
                    type="checkbox"
                    checked={filters.skin === s}
                    onChange={(e) => onChange('skin', e.target.checked ? s : '')}
                  />
                  <span>{t(`attributes.skin.${s}`)}</span>
                </label>
              ))}
            </div>
          </details>

          <details className={styles.filterGroup} open={activeCat === 'skincare'}>
            <summary className={styles.filterSummary}>{t('catalog.filterConcern')}</summary>
            <div className={styles.filterBody}>
              {CONCERNS.map((c) => (
                <label key={c} className={styles.checkLabel}>
                  <input
                    type="checkbox"
                    checked={filters.concern === c}
                    onChange={(e) => onChange('concern', e.target.checked ? c : '')}
                  />
                  <span>{t(`attributes.concern.${c}`)}</span>
                </label>
              ))}
            </div>
          </details>
        </>
      )}

      <div className={styles.filterGroup}>
        <label className={styles.checkLabel}>
          <input
            type="checkbox"
            checked={filters.inStock === 'true'}
            onChange={(e) => onChange('inStock', e.target.checked ? 'true' : '')}
          />
          <span>{t('catalog.inStockOnly')}</span>
        </label>
      </div>
    </div>
  );
}
