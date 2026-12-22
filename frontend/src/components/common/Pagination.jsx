import { useTranslation } from 'react-i18next';
import styles from './Pagination.module.css';

export function Pagination({ page, lastPage, onPageChange }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language !== 'en';

  if (!lastPage || lastPage <= 1) return null;

  const firstLabel = isAr ? 'الأول' : 'First';
  const lastLabel = isAr ? 'الأخير' : 'Last';

  return (
    <nav className={styles.nav} aria-label="Pagination">
      <div className={styles.row}>
        <button
          type="button"
          className={styles.pageBtn}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
        >
          {firstLabel}
        </button>

        <button
          type="button"
          className={styles.pageBtn}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          {t('common.prev')}
        </button>

        <span className={styles.meta} aria-current="page">
          {t('catalog.pageOf', { page, lastPage })}
        </span>

        <button
          type="button"
          className={styles.pageBtn}
          disabled={page >= lastPage}
          onClick={() => onPageChange(page + 1)}
        >
          {t('common.next')}
        </button>

        <button
          type="button"
          className={styles.pageBtn}
          disabled={page >= lastPage}
          onClick={() => onPageChange(lastPage)}
        >
          {lastLabel}
        </button>
      </div>
    </nav>
  );
}
