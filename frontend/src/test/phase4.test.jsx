import { describe, it, expect, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../i18n';
import { renderAtRoute } from './renderApp';
import { useAuthStore } from '../store/authStore';
import { useAdminStore } from '../store/adminStore';
import { useOrderStore } from '../store/orderStore';

describe('Phase 4 — Admin Panel, Audit Log & Accessibility Checks', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ar');
    useAuthStore.setState({
      user: { id: 'u-admin', name: 'اسامه السامعي', email: 'admin@demo.test', role: 'admin' },
    });
  });

  it('loads Admin reports KPIs and updates inventory with an audit log entry', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin');

    expect(await screen.findByText(/لوحة الإدارة/)).toBeInTheDocument();
    expect(screen.getByText('إجمالي الطلبات')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'المنتجات والمخزون' }));
    const stockInput = screen.getByLabelText('stock-FS-001');
    await user.clear(stockInput);
    await user.type(stockInput, '25');
    expect(useAdminStore.getState().stockOverrides['FS-001']).toBe(25);

    await user.click(screen.getByRole('tab', { name: 'سجل التدقيق' }));
    expect(screen.getAllByText('STOCK_UPDATE').length).toBeGreaterThan(0);
  });

  it('requires confirmation dialog before cancelling an order in Admin', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin');

    await user.click(await screen.findByRole('tab', { name: 'الطلبات' }));
    const select = screen.getByLabelText('status-FS-2026-1001');
    await user.selectOptions(select, 'cancelled');

    // Confirmation dialog appears (error prevention H5)
    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    await user.click(screen.getByTestId('confirm-dialog-ok'));
    expect(useOrderStore.getState().getOrderById('FS-2026-1001').status).toBe('cancelled');
  });

  it('allows creating a demo coupon and moderating reviews', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin');

    await user.click(await screen.findByRole('tab', { name: 'الكوبونات' }));
    await user.type(screen.getByLabelText('الكود'), 'VIP20');
    await user.click(screen.getByRole('button', { name: 'حفظ' }));
    expect((await screen.findAllByText('VIP20')).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('tab', { name: 'مراجعة التقييمات' }));
    const hideButtons = screen.getAllByRole('button', { name: 'إخفاء' });
    await user.click(hideButtons[0]);
    expect(screen.getByText('مخفي')).toBeInTheDocument();
  });

  it('provides semantic landmarks, skip link, and closes mobile drawer with Escape', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    expect(await screen.findByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText('الانتقال إلى المحتوى الرئيسي')).toHaveAttribute('href', '#main-content');

    await user.click(screen.getByRole('button', { name: 'القائمة' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
