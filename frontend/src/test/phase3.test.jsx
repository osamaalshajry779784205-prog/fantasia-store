import { describe, it, expect, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../i18n';
import { renderAtRoute } from './renderApp';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useOrderStore } from '../store/orderStore';

describe('Phase 3 — Cart, Coupons, Wishlist, COD Checkout, Orders & Demo Auth', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ar');
    useCartStore.setState({
      items: [],
      userCarts: {},
      wishlist: [],
      giftWrap: false,
      giftMessage: '',
      couponCode: '',
      couponDiscountMinor: 0,
    });
    useAuthStore.setState({ user: null });
  });

  it('updates quantities, applies valid coupon WELCOME10, and rejects invalid coupon', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem('p1', 'FS-001', 1, 15);
    renderAtRoute('/cart');

    expect(await screen.findByText(/Dior Homme Parfum/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '+' }));
    expect(screen.getByTestId('qty-FS-001')).toHaveTextContent('2');

    const couponInput = screen.getByPlaceholderText(/WELCOME10/);
    await user.type(couponInput, 'BADCODE');
    await user.click(screen.getByRole('button', { name: 'تطبيق' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/غير صالح/);

    await user.clear(couponInput);
    await user.type(couponInput, 'WELCOME10');
    await user.click(screen.getByRole('button', { name: 'تطبيق' }));
    expect(await screen.findByText('WELCOME10')).toBeInTheDocument();
  });

  it('merges guest cart with saved user cart upon demo login', async () => {
    const user = userEvent.setup();
    useCartStore.setState({
      items: [{ productId: 'p1', sku: 'FS-001', quantity: 1, maxStock: 15 }],
      userCarts: {
        'u-customer': [{ productId: 'p2', sku: 'FS-002', quantity: 2, maxStock: 15 }],
      },
    });

    const { router } = renderAtRoute('/login');
    await user.click(await screen.findByRole('button', { name: /تعبئة حساب العميل/ }));
    await user.click(screen.getByTestId('login-submit'));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/account');
    });
    const merged = useCartStore.getState().items;
    expect(merged).toHaveLength(2);
    expect(merged.some((i) => i.sku === 'FS-001')).toBe(true);
    expect(merged.some((i) => i.sku === 'FS-002')).toBe(true);
  });

  it('validates address inline and completes COD checkout to order confirmation & tracking', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem('p1', 'FS-001', 1, 15);
    const { router } = renderAtRoute('/checkout');

    // Submit empty address → inline validation alerts appear
    await user.click(await screen.findByTestId('checkout-next-delivery'));
    expect((await screen.findAllByRole('alert')).length).toBeGreaterThan(0);

    // Fill valid address
    await user.type(screen.getByLabelText('الاسم الكامل'), 'فيصل السبيعي');
    await user.type(screen.getByLabelText('رقم الجوال'), '0551234567');
    await user.type(screen.getByLabelText('المدينة'), 'جدة');
    await user.type(screen.getByLabelText('الحي'), 'الشاطئ');
    await user.type(screen.getByLabelText('الشارع والمبنى'), 'شارع الكورنيش 22');

    await user.click(screen.getByTestId('checkout-next-delivery'));
    await user.click(await screen.findByTestId('checkout-next-payment'));
    expect(await screen.findByText(/الدفع عند الاستلام/)).toBeInTheDocument();
    await user.click(screen.getByTestId('checkout-next-review'));
    await user.click(await screen.findByTestId('checkout-confirm'));

    await waitFor(() => {
      expect(router.state.location.pathname).toMatch(/^\/order\/FS-2026-\d+\/confirmation$/);
    });
    expect(await screen.findByText('تم استلام طلبك بنجاح!')).toBeInTheDocument();
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('tracks seeded demo order FS-2026-1001 and supports reorder from Account', async () => {
    const user = userEvent.setup();
    renderAtRoute('/track?id=FS-2026-1001');
    expect(await screen.findByText('FS-2026-1001')).toBeInTheDocument();
    expect(screen.getByText(/Dior Homme Parfum/)).toBeInTheDocument();

    // Reorder from logged-in account
    useAuthStore.setState({
      user: { id: 'u-customer', name: 'نورة العتيبي', email: 'noura@demo.test', role: 'customer' },
    });
    expect(useOrderStore.getState().getOrderById('FS-2026-1001')).not.toBeNull();
    const { router } = renderAtRoute('/account');
    await user.click(await screen.findByTestId('reorder-FS-2026-1001'));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/cart');
    });
    expect(useCartStore.getState().items.length).toBeGreaterThan(0);
  });

  it('displays wishlist products', async () => {
    useCartStore.setState({ wishlist: ['p5'] });
    renderAtRoute('/wishlist');
    expect((await screen.findAllByText(/SKIN1004/)).length).toBeGreaterThan(0);
  });
});
