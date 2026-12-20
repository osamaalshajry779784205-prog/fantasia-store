import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../../api/client';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { Badge } from '../../components/ui/Badge';

export default function BrandsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'ar';

  const { data, isLoading } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
  });

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBlockEnd: 'var(--space-6)' }}>
        <h1 style={{ margin: 0 }}>{t('nav.brands')}</h1>
        <Badge tone="warning">{t('common.demoBadge')}</Badge>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 'var(--space-4)',
        }}
      >
        {(data?.brands ?? []).map((b) => (
          <Link
            key={b.id}
            to={`/brands/${b.slug}`}
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderInlineStart: `5px solid ${b.color}`,
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-5)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-1)',
            }}
          >
            <strong style={{ fontSize: 'var(--text-lg)' }}>{b.name[lang]}</strong>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
              {b.origin[lang]}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
