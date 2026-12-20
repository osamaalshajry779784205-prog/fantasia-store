import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import styles from './Account.module.css';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className={`container ${styles.authWrap}`}>
      <div className={styles.card}>
        <Badge tone="warning">{t('common.demoBadge')}</Badge>
        <h1 style={{ marginBlockStart: 'var(--space-2)' }}>{t('auth.forgotPassword')}</h1>
        {sent ? (
          <p role="status" style={{ color: 'var(--color-success)' }}>
            {t('auth.resetSent')}
          </p>
        ) : (
          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setSent(true);
            }}
          >
            <Input
              label={t('auth.email')}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" fullWidth>
              {t('auth.forgotPassword')}
            </Button>
          </form>
        )}
        <p style={{ marginBlockStart: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
          <Link to="/login">{t('auth.login')}</Link>
        </p>
      </div>
    </div>
  );
}
