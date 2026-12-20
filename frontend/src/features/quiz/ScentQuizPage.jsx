import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../../api/client';
import { ProductCard } from '../../components/common/ProductCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { PageSkeleton } from '../../components/ui/Skeleton';
import styles from './QuizPage.module.css';

const STEPS = [
  { key: 'gender', titleKey: 'quiz.q1', options: ['women', 'men', 'unisex', 'any'] },
  { key: 'family', titleKey: 'quiz.q2', options: ['oriental', 'woody', 'floral', 'fresh', 'citrus', 'musky', 'any'] },
  { key: 'occasion', titleKey: 'quiz.q3', options: ['daily', 'office', 'evening', 'special', 'sport', 'any'] },
  { key: 'longevity', titleKey: 'quiz.q4', options: ['veryLong', 'long', 'moderate', 'short', 'any'] },
];

/** Pure deterministic rule-based perfume matcher (no AI/ML). */
function scorePerfume(product, answers, t) {
  const p = product.perfume;
  if (!p) return null;
  let score = 0;
  let max = 0;
  const reasons = [];

  if (answers.gender && answers.gender !== 'any') {
    max += 30;
    if (p.gender === answers.gender || p.gender === 'unisex') {
      score += p.gender === answers.gender ? 30 : 20;
      reasons.push(t(`attributes.gender.${p.gender}`));
    }
  }
  if (answers.family && answers.family !== 'any') {
    max += 35;
    if (p.family === answers.family) {
      score += 35;
      reasons.push(t(`attributes.family.${p.family}`));
    }
  }
  if (answers.occasion && answers.occasion !== 'any') {
    max += 20;
    if (p.occasions.includes(answers.occasion)) {
      score += 20;
      reasons.push(t(`attributes.occasion.${answers.occasion}`));
    }
  }
  if (answers.longevity && answers.longevity !== 'any') {
    max += 15;
    if (p.longevity === answers.longevity) {
      score += 15;
      reasons.push(t(`attributes.longevity.${p.longevity}`));
    }
  }

  const pct = max === 0 ? 85 : Math.max(20, Math.round((score / max) * 100));
  return { product, pct, reasons };
}

export default function ScentQuizPage() {
  const { t, i18n } = useTranslation();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);

  const lang = i18n.language === 'en' ? 'en' : 'ar';

  const { data, isLoading } = useQuery({
    queryKey: ['all-perfumes-for-quiz'],
    queryFn: () => apiClient.getProducts({ perPage: 50 }),
  });

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
  });

  if (isLoading) return <PageSkeleton />;

  const brandsMap = new Map((taxonomy?.brands ?? []).map((b) => [b.id, b]));
  const current = STEPS[step];

  function labelFor(stepKey, opt) {
    if (opt === 'any') return t('quiz.any');
    return t(`attributes.${stepKey}.${opt}`);
  }

  function selectOption(opt) {
    setAnswers((prev) => ({ ...prev, [current.key]: opt }));
  }

  const matches = done
    ? (data?.items ?? [])
        .map((p) => scorePerfume(p, answers, t))
        .filter(Boolean)
        .sort((a, b) => b.pct - a.pct || b.product.rating - a.product.rating)
        .slice(0, 4)
    : [];

  return (
    <div className={`container ${styles.page}`}>
      <Badge tone="info">{t('common.ruleBasedBadge')}</Badge>
      <h1 style={{ marginBlockStart: 'var(--space-2)' }}>{t('quiz.title')}</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBlockEnd: 'var(--space-2)' }}>
        {t('quiz.subtitle')}
      </p>
      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', margin: 0 }}>
        ℹ {t('quiz.disclaimer')}
      </p>

      {!done ? (
        <div className={styles.card}>
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-accent)' }}>
            {t('quiz.stepOf', { step: step + 1, total: STEPS.length })}
          </div>
          <div className={styles.progress} role="progressbar" aria-valuenow={step + 1} aria-valuemax={STEPS.length}>
            <div
              className={styles.progressFill}
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>

          <h2>{t(current.titleKey)}</h2>

          <div className={styles.options}>
            {current.options.map((opt) => {
              const active = answers[current.key] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  className={`${styles.optionBtn} ${active ? styles.optionActive : ''}`}
                  onClick={() => selectOption(opt)}
                >
                  {labelFor(current.key, opt)}
                </button>
              );
            })}
          </div>

          <div className={styles.navRow}>
            <Button
              variant="secondary"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
            >
              {t('common.prev')}
            </Button>

            {step < STEPS.length - 1 ? (
              <Button
                disabled={!answers[current.key]}
                onClick={() => setStep((s) => s + 1)}
              >
                {t('common.next')}
              </Button>
            ) : (
              <Button
                disabled={!answers[current.key]}
                onClick={() => setDone(true)}
                data-testid="quiz-submit"
              >
                {t('quiz.showResults')}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
            <h2 style={{ margin: 0 }}>{t('quiz.resultsHeading')}</h2>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setDone(false);
                setStep(0);
                setAnswers({});
              }}
            >
              {t('quiz.retake')}
            </Button>
          </div>

          <div className={styles.resultsGrid}>
            {matches.map(({ product, pct, reasons }) => (
              <div key={product.id}>
                <ProductCard
                  product={product}
                  brandName={brandsMap.get(product.brandId)?.name[lang]}
                />
                <div className={styles.matchNote}>
                  <strong>{t('quiz.matchScore', { score: pct })}</strong>
                  {reasons.length > 0 && (
                    <div>
                      {t('quiz.whyMatched')} {reasons.join(' · ')}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
