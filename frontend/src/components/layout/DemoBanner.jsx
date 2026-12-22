import { useTranslation } from 'react-i18next';
import { isDemoMode } from '../../api/client';
import styles from './DemoBanner.module.css';

export function DemoBanner() {
  const { t } = useTranslation();
  if (!isDemoMode || import.meta.env.VITE_HIDE_DEMO_BANNER === 'true') return null;
  return (
    <div className={styles.banner} role="note" data-testid="demo-banner">
      <div className="container">{t('demo.banner')}</div>
    </div>
  );
}
