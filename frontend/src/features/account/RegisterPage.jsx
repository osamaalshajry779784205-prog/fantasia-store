import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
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

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const demoRegister = useAuthStore((s) => s.demoRegister);
  const demoLogin = useAuthStore((s) => s.demoLogin);
  const cartItems = useCartStore((s) => s.items);
  const mergeOnLogin = useCartStore((s) => s.mergeOnLogin);
  const pushToast = useToastStore((s) => s.push);
  const [formError, setFormError] = useState('');

  const schema = z.object({
    name: z.string().trim().min(3, t('validation.minLength', { min: 3 })),
    email: z.string().trim().email(t('validation.invalidEmail')),
    phone: z.string().trim().regex(/^[0-9+\-\s]{9,14}$/, t('validation.invalidPhone')),
    password: z.string().min(6, t('validation.minLength', { min: 6 })),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    setFormError('');
    if (isApiMode) {
      try {
        const res = await apiClient.register(values);
        demoLogin(res.user);
        if (cartItems.length > 0) {
          await apiClient.mergeCart(cartItems.map((i) => ({ sku: i.sku, quantity: i.quantity })));
        }
        pushToast({ type: 'success', message: t('auth.mergedCartToast') });
        navigate('/account', { replace: true });
      } catch (err) {
        setFormError(err.status === 422 ? t('auth.emailExists') : err.message);
      }
      return;
    }

    const res = demoRegister(values);
    if (res.error) {
      setFormError(t('auth.emailExists'));
      return;
    }
    mergeOnLogin(res.user.id);
    pushToast({ type: 'success', message: t('auth.mergedCartToast') });
    navigate('/account', { replace: true });
  }

  return (
    <div className={`container ${styles.authWrap}`}>
      <div className={styles.card}>
        {!isApiMode && <Badge tone="warning">{t('common.demoBadge')}</Badge>}
        <h1 style={{ marginBlockStart: 'var(--space-2)' }}>{t('auth.register')}</h1>
        {!isApiMode && (
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', margin: 0 }}>
            {t('auth.demoNotice')}
          </p>
        )}

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input label={t('auth.fullName')} error={errors.name?.message} {...register('name')} />
          <Input label={t('auth.email')} type="email" error={errors.email?.message} {...register('email')} />
          <Input label={t('auth.phone')} error={errors.phone?.message} {...register('phone')} />
          <Input label={t('auth.password')} type="password" error={errors.password?.message} {...register('password')} />
          {formError && (
            <p role="alert" style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)', margin: 0 }}>
              {formError}
            </p>
          )}
          <Button type="submit" fullWidth size="lg">
            {t('auth.register')}
          </Button>
        </form>

        <p style={{ marginBlockStart: 'var(--space-4)', fontSize: 'var(--text-sm)', textAlign: 'center' }}>
          {t('auth.haveAccount')} <Link to="/login" style={{ fontWeight: 700 }}>{t('auth.login')}</Link>
        </p>
      </div>
    </div>
  );
}
