import { describe, it, expect, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../i18n';
import { renderAtRoute } from './renderApp';
import { useAuthStore } from '../store/authStore';
import { normalizeText, matchesQuery } from '../lib/text';
import { convertMinor, formatMoney, discountPercent, parsePriceText } from '../lib/money';
import { apiClient, isDemoMode } from '../api/client';

describe('Phase 1 — Core Layout, RTL/LTR, Routing & Demo Layer', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ar');
    useAuthStore.setState({ user: null });
  });

  it('defaults to Arabic RTL and displays the DEMO banner', async () => {
    renderAtRoute('/');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByTestId('demo-banner')).toBeInTheDocument();
    expect((await screen.findAllByText(/Dior Homme Parfum/)).length).toBeGreaterThan(0);
  });

  it('switches to English LTR and updates document dir/lang', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');
    const toggle = screen.getByTestId('lang-toggle');
    await user.click(toggle);
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('en');
      expect(document.documentElement.dir).toBe('ltr');
    });
    expect((await screen.findAllByText(/Dior Homme Parfum/)).length).toBeGreaterThan(0);
  });

  it('renders 404 page for unknown routes', async () => {
    renderAtRoute('/this-route-does-not-exist');
    expect(await screen.findByText('404')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from /account to /login', async () => {
    const { router } = renderAtRoute('/account');
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
  });

  it('redirects non-admin users from /admin to /403', async () => {
    useAuthStore.setState({ user: { id: 'u1', name: 'Noura', role: 'customer' } });
    const { router } = renderAtRoute('/admin');
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/403');
    });
    expect(await screen.findByText('403')).toBeInTheDocument();
  });
});

describe('Utilities — Arabic normalization & Money', () => {
  it('normalizes Arabic variants (أ/إ/آ, ة, ى, tashkeel)', () => {
    expect(normalizeText('أَنبَر رُويال')).toBe('انبر رويال');
    expect(matchesQuery('حديقة الحمضيات', 'حديقه')).toBe(true);
  });

  it('parses, converts and formats minor units safely', () => {
    expect(parsePriceText('85.000,00 YER')).toBe(85000);
    expect(parsePriceText('4.500,00 YER')).toBe(4500);
    expect(parsePriceText('0,00 YER')).toBe(0);
    expect(convertMinor(85000, 'YER')).toBe(85000);
    expect(discountPercent(42000, 48000)).toBe(12);
    expect(formatMoney(85000, { currency: 'YER', locale: 'ar-YE' })).toBe('85,000 ر.ي');
    expect(formatMoney(85000, { currency: 'YER', locale: 'en-US' })).toBe('85,000 YER');
    expect(() => convertMinor(420.5, 'YER')).toThrow(TypeError);
  });

  it('demo adapter filters products and validates coupons', async () => {
    expect(isDemoMode).toBe(true);
    const res = await apiClient.getProducts({ category: 'perfume' });
    expect(res.items.length).toBeGreaterThan(0);
    const ok = await apiClient.validateCoupon('WELCOME10', 20000);
    expect(ok.valid).toBe(true);
    expect(ok.discountMinor).toBe(2000);
    const bad = await apiClient.validateCoupon('NOPE', 20000);
    expect(bad.valid).toBe(false);
  });
});
