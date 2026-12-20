import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Search, Clock } from 'lucide-react';
import { apiClient } from '../../api/client';
import { useRecentStore } from '../../store/recentStore';
import styles from './SearchBox.module.css';

export function SearchBox({ initialQuery = '', className = '' }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const inputId = useId();
  const catId = useId();
  const wrapRef = useRef(null);

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('');
  const [debounced, setDebounced] = useState(initialQuery);
  const [open, setOpen] = useState(false);

  const recentSearches = useRecentStore((s) => s.recentSearches);
  const recordSearch = useRecentStore((s) => s.recordSearch);
  const clearSearches = useRecentStore((s) => s.clearSearches);

  const lang = i18n.language === 'en' ? 'en' : 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 180);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function onClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
    staleTime: 300_000,
  });

  const { data } = useQuery({
    queryKey: ['search-suggestions', debounced],
    queryFn: () => apiClient.getSearchSuggestions(debounced),
    enabled: debounced.length >= 1,
    staleTime: 30_000,
  });

  function submitTerm(term) {
    const clean = term.trim();
    if (clean) recordSearch(clean);
    setOpen(false);
    const params = new URLSearchParams();
    if (clean) params.set('q', clean);
    if (category) params.set('category', category);
    const qs = params.toString();
    navigate(qs ? `/catalog?${qs}` : '/catalog');
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitTerm(query);
  }

  const hasSuggestions =
    data &&
    (data.products.length > 0 || data.brands.length > 0 || data.categories.length > 0);

  return (
    <div ref={wrapRef} className={`${styles.wrap} ${className}`}>
      <form className={styles.form} role="search" onSubmit={handleSubmit}>
        <label htmlFor={catId} className="sr-only">
          {t('catalog.filterCategory')}
        </label>
        <select
          id={catId}
          className={styles.catSelect}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">{t('search.categoryAll')}</option>
          {(taxonomy?.categories ?? []).map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name[lang]}
            </option>
          ))}
        </select>

        <label htmlFor={inputId} className="sr-only">
          {t('search.label')}
        </label>
        <input
          id={inputId}
          type="search"
          className={styles.input}
          placeholder={t('search.placeholder')}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          aria-expanded={open}
          aria-autocomplete="list"
        />
        <button type="submit" className={styles.submit} aria-label={t('search.submit')}>
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">{t('search.submit')}</span>
        </button>
      </form>

      {open && (debounced.length > 0 || recentSearches.length > 0) && (
        <div className={styles.dropdown} role="region" aria-label={t('search.suggestions')}>
          {debounced.length === 0 && recentSearches.length > 0 && (
            <div className={styles.group}>
              <div className={styles.groupHeader}>
                <span>{t('search.recent')}</span>
                <button type="button" className={styles.clearBtn} onClick={clearSearches}>
                  {t('search.clearRecent')}
                </button>
              </div>
              <ul className={styles.list}>
                {recentSearches.map((term) => (
                  <li key={term}>
                    <button
                      type="button"
                      className={styles.item}
                      onClick={() => {
                        setQuery(term);
                        submitTerm(term);
                      }}
                    >
                      <Clock size={14} aria-hidden="true" />
                      <span>{term}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {debounced.length > 0 && hasSuggestions && (
            <>
              {data.products.length > 0 && (
                <div className={styles.group}>
                  <div className={styles.groupHeader}>{t('search.products')}</div>
                  <ul className={styles.list}>
                    {data.products.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/p/${p.slug}`}
                          className={styles.item}
                          onClick={() => setOpen(false)}
                        >
                          <img
                            src={p.images[0].src}
                            alt=""
                            width={34}
                            height={34}
                            className={styles.miniThumb}
                          />
                          <span>{p.name[lang]}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.brands.length > 0 && (
                <div className={styles.group}>
                  <div className={styles.groupHeader}>{t('search.brands')}</div>
                  <ul className={styles.list}>
                    {data.brands.map((b) => (
                      <li key={b.id}>
                        <Link
                          to={`/brands/${b.slug}`}
                          className={styles.item}
                          onClick={() => setOpen(false)}
                        >
                          {b.name[lang]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.categories.length > 0 && (
                <div className={styles.group}>
                  <div className={styles.groupHeader}>{t('search.categories')}</div>
                  <ul className={styles.list}>
                    {data.categories.map((c) => (
                      <li key={c.id}>
                        <Link
                          to={`/c/${c.slug}`}
                          className={styles.item}
                          onClick={() => setOpen(false)}
                        >
                          {c.name[lang]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Link
                to={`/catalog?q=${encodeURIComponent(debounced)}`}
                className={styles.viewAll}
                onClick={() => {
                  recordSearch(debounced);
                  setOpen(false);
                }}
              >
                {t('search.viewAll', { q: debounced })}
              </Link>
            </>
          )}

          {debounced.length > 0 && data && !hasSuggestions && (
            <p className={styles.empty}>{t('search.noSuggestions')}</p>
          )}
        </div>
      )}
    </div>
  );
}
