import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../../api/client';
import { ProductCard } from '../../components/common/ProductCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { PageSkeleton } from '../../components/ui/Skeleton';
import styles from './QuizPage.module.css';

const SKIN_TYPES = ['sensitive', 'dry', 'oily', 'combination', 'normal'];
const CONCERNS = ['dryness', 'redness', 'acne', 'pores', 'dullness', 'pigmentation'];
const TONES = [
  { key: 'fair', skuHint: '110' },
  { key: 'medium', skuHint: '220' },
  { key: 'tan', skuHint: '330' },
  { key: 'deep', skuHint: '440' },
];

export default function ShadeHelperPage() {
  const { t, i18n } = useTranslation();
  const [skin, setSkin] = useState('sensitive');
  const [concern, setConcern] = useState('dryness');
  const [tone, setTone] = useState('medium');
  const [submitted, setSubmitted] = useState(false);

  const lang = i18n.language === 'en' ? 'en' : 'ar';

  const { data, isLoading } = useQuery({
    queryKey: ['all-cosmetics-for-helper'],
    queryFn: () => apiClient.getProducts({ perPage: 50 }),
  });

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
  });

  if (isLoading) return <PageSkeleton />;

  const brandsMap = new Map((taxonomy?.brands ?? []).map((b) => [b.id, b]));

  const matches = submitted
    ? (data?.items ?? [])
        .filter((p) => p.cosmetic)
        .map((p) => {
          let score = 0;
          if (p.cosmetic.skinTypes.includes(skin)) score += 40;
          else if (p.cosmetic.skinTypes.includes('all')) score += 20;
          if (p.cosmetic.concerns.includes(concern)) score += 40;
          const toneObj = TONES.find((x) => x.key === tone);
          if (toneObj && p.variants.some((v) => v.sku.includes(toneObj.skuHint))) {
            score += 30;
          }
          return { product: p, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
    : [];

  return (
    <div className={`container ${styles.page}`}>
      <Badge tone="info">{t('common.ruleBasedBadge')}</Badge>
      <h1 style={{ marginBlockStart: 'var(--space-2)' }}>{t('shadeHelper.title')}</h1>
      <p style={{ color: 'var(--color-text-muted)' }}>{t('shadeHelper.subtitle')}</p>

      <div className={styles.card}>
        <div className={styles.formGrid}>
          <label>
            <strong>{t('shadeHelper.skinLabel')}</strong>
            <select className={styles.select} value={skin} onChange={(e) => setSkin(e.target.value)}>
              {SKIN_TYPES.map((s) => (
                <option key={s} value={s}>{t(`attributes.skin.${s}`)}</option>
              ))}
            </select>
          </label>

          <label>
            <strong>{t('shadeHelper.concernLabel')}</strong>
            <select className={styles.select} value={concern} onChange={(e) => setConcern(e.target.value)}>
              {CONCERNS.map((c) => (
                <option key={c} value={c}>{t(`attributes.concern.${c}`)}</option>
              ))}
            </select>
          </label>

          <label>
            <strong>{t('shadeHelper.toneLabel')}</strong>
            <select className={styles.select} value={tone} onChange={(e) => setTone(e.target.value)}>
              {TONES.map((tn) => (
                <option key={tn.key} value={tn.key}>{t(`shadeHelper.tones.${tn.key}`)}</option>
              ))}
            </select>
          </label>
        </div>

        <Button onClick={() => setSubmitted(true)} data-testid="helper-submit">
          {t('shadeHelper.findMatches')}
        </Button>

        {submitted && (
          <div style={{ marginBlockStart: 'var(--space-6)' }}>
            <h2>{t('shadeHelper.resultsHeading')}</h2>
            <div className={styles.resultsGrid}>
              {matches.map(({ product }) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  brandName={brandsMap.get(product.brandId)?.name[lang]}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
