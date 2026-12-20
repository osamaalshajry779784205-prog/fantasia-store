import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { StateBox } from '../ui/StateBox';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

/**
 * Route scaffold placeholder used in Phase 1 for routes scheduled in Phases 2-4.
 */
export function PlaceholderPage({ titleKey, phaseKey = 'common.phase2', extraBadgeKey = null }) {
  const { t } = useTranslation();
  return (
    <div className="container">
      <StateBox
        badge={
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Badge tone="primary">{t(phaseKey)}</Badge>
            <Badge tone="warning">{t('common.demoBadge')}</Badge>
            {extraBadgeKey && <Badge tone="info">{t(extraBadgeKey)}</Badge>}
          </div>
        }
        title={t(titleKey)}
        description={t('common.comingSoonDesc', { phase: t(phaseKey) })}
        actions={
          <Link to="/">
            <Button variant="secondary">{t('common.backHome')}</Button>
          </Link>
        }
      />
    </div>
  );
}
