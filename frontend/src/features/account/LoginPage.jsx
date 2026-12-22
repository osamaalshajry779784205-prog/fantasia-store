import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useToastStore } from '../../store/toastStore';
import { apiClient, isApiMode } from '../../api/client';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import styles from './Account.module.css';

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const demoLoginByEmail = useAuthStore((s) => s.demoLoginByEmail);
  const demoLogin = useAuthStore((s) => s.demoLogin);
  const cartItems = useCartStore((s) => s.items);
  const mergeOnLogin = useCartStore((s) => s.mergeOnLogin);
  const pushToast = useToastStore((s) => s.push);
  const [formError, setFormError] = useState('');

  const schema = z.object({
    email: z.string().trim().email(t('validation.invalidEmail')),
    password: z.string().min(6, t('validation.minLength', { min: 6 })),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    setFormError('');
    if (isApiMode) {
      try {
        const res = await apiClient.login(values);
        demoLogin(res.user);
        if (cartItems.length > 0) {
          await apiClient.mergeCart(cartItems.map((i) => ({ sku: i.sku, quantity: i.quantity })));
        }
        pushToast({ type: 'success', message: t('auth.mergedCartToast') });
        const dest = location.state?.from || (res.user.role === 'admin' ? '/admin' : '/account');
        navigate(dest, { replace: true });
      } catch (err) {
        setFormError(err.status === 401 ? t('auth.invalidCredentials') : err.message);
      }
      return;
    }

    const user = demoLoginByEmail(values.email);
    if (!user) {
      setFormError(t('auth.invalidCredentials'));
      return;
    }
    mergeOnLogin(user.id);
    pushToast({ type: 'success', message: t('auth.mergedCartToast') });
    const dest = location.state?.from || (user.role === 'admin' ? '/admin' : '/account');
    navigate(dest, { replace: true });
  }

  return (
    <div className={`container ${styles.authWrap}`}>
      <div className={styles.card}>
        <Badge tone="warning">{t('common.demoBadge')}</Badge>
        <h1 style={{ marginBlockStart: 'var(--space-2)' }}>{t('auth.login')}</h1>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', margin: 0 }}>
          {t('auth.demoNotice')}
        </p>

        <div className={styles.demoHint}>
          <div>{t('auth.demoQuickHint')}</div>
          <div className={styles.quickBtns}>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setValue('email', 'noura@demo.test');
                setValue('password', 'CustomerDemo123!');
              }}
            >
              {t('auth.fillCustomer')}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setValue('email', 'admin@demo.test');
                setValue('password', 'AdminDemo123!');
              }}
            >
              {t('auth.fillAdmin')}
            </Button>
          </div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input
            label={t('auth.email')}
            type="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label={t('auth.password')}
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />
          {formError && (
            <p role="alert" style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)', margin: 0 }}>
              {formError}
            </p>
          )}
          <Button type="submit" fullWidth size="lg" data-testid="login-submit">
            {t('auth.login')}
          </Button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBlockStart: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
          <Link to="/forgot-password">{t('auth.forgotPassword')}</Link>
          <Link to="/register">{t('auth.register')}</Link>
        </div>
      </div>
    </div>
  );
}
