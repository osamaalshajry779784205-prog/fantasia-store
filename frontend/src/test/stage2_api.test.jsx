import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import i18n from '../i18n';
import { apiRequest, getApiToken, setApiToken, httpAdapter } from '../api/http/adapter';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { usePreferencesStore } from '../store/preferencesStore';

describe('Stage 2 — HTTP API Client & Storefront Integration', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    setApiToken(null);
    useCartStore.setState({ items: [], couponCode: '', giftWrap: false, giftMessage: '' });
    useAuthStore.setState({ user: null });
    usePreferencesStore.setState({ currency: 'YER' });
    await i18n.changeLanguage('ar');
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('attaches Bearer token header and parses JSON responses', async () => {
    setApiToken('test-token-123');
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, name: 'Test User' }),
    });

    const data = await apiRequest('/auth/me');
    expect(data).toEqual({ id: 1, name: 'Test User' });
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    const [, init] = globalThis.fetch.mock.calls[0];
    expect(init.headers.Authorization).toBe('Bearer test-token-123');
  });

  it('clears stored token on 401 Unauthorized and throws structured error', async () => {
    setApiToken('expired-token');
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ message: 'Unauthenticated.' }),
    });

    await expect(apiRequest('/auth/me')).rejects.toMatchObject({
      message: 'Unauthenticated.',
      status: 401,
    });
    expect(getApiToken()).toBeNull();
  });

  it('surfaces 403 Forbidden and 422 validation errors with details', async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ message: 'Forbidden' }),
    });
    await expect(apiRequest('/admin/dashboard')).rejects.toMatchObject({
      status: 403,
      message: 'Forbidden',
    });

    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: async () => ({
        message: 'The email has already been taken.',
        errors: { email: ['The email has already been taken.'] },
      }),
    });
    await expect(httpAdapter.register({ email: 'dup@demo.test' })).rejects.toMatchObject({
      status: 422,
      errors: { email: ['The email has already been taken.'] },
    });
  });

  it('sends idempotency_key and payment_method on createOrder', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ data: { order_number: 'ORD-100', status: 'pending', total_minor: 85000 } }),
    });

    const payload = {
      idempotency_key: 'idem-abc-123',
      payment_method: 'cod',
      items: [{ sku: 'SKU-1', quantity: 1 }],
      address: { fullName: 'نورة', phone: '0501234567', city: 'الرياض', district: 'الياسمين', street: '14' },
    };
    const res = await httpAdapter.createOrder(payload);
    expect(res.data.order_number).toBe('ORD-100');

    const [url, init] = globalThis.fetch.mock.calls[0];
    expect(url).toMatch(/\/orders$/);
    expect(init.method).toBe('POST');
    const sent = JSON.parse(init.body);
    expect(sent.idempotency_key).toBe('idem-abc-123');
    expect(sent.payment_method).toBe('cod');
  });

  it('switching language does not clear cart items or logged-in user session', async () => {
    useAuthStore.getState().demoLogin({ id: 'u-1', name: 'Noura', email: 'noura@demo.test', role: 'customer' });
    useCartStore.getState().addItem('p1', 'SKU-P1', 2);

    await i18n.changeLanguage('en');
    usePreferencesStore.getState().setCurrency('SAR');
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
    expect(useAuthStore.getState().user?.email).toBe('noura@demo.test');

    await i18n.changeLanguage('ar');
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useAuthStore.getState().user?.email).toBe('noura@demo.test');
  });
});
