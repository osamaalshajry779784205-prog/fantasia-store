import { describe, it, expect, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAtRoute } from './renderApp';
import { useAuthStore } from '../store/authStore';

describe('Stage 3 — Expanded Admin Panel (Bulk CSV, Settings & Invoice)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: { id: 'u-admin', name: 'Admin', email: 'admin@demo.test', role: 'admin' },
    });
  });

  it('validates CSV preview with valid and invalid rows and saves store settings', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin');

    // Switch to Bulk CSV tab
    const bulkTab = await screen.findByRole('tab', { name: /CSV/i });
    await user.click(bulkTab);

    const textarea = screen.getByLabelText('csv-input');
    await user.clear(textarea);
    await user.type(
      textarea,
      'name_ar,name_en,sku,price_minor,stock,status\nعطر جديد,New Scent,NEW-01,50000,10,published\n,Bad,,abc,-1,published'
    );

    await user.click(screen.getByRole('button', { name: /معاينة التحقق|Preview Validation/i }));
    const report = await screen.findByTestId('csv-report');
    expect(report.textContent).toContain('Valid: 1');
    expect(report.textContent).toContain('Errors: 1');

    // Switch to Store Settings tab and save primary color
    const settingsTab = screen.getByRole('tab', { name: /إعدادات المتجر|Store Settings/i });
    await user.click(settingsTab);
    await user.click(screen.getByRole('button', { name: /حفظ|Save/i }));

    await waitFor(() => {
      expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe('#5B2145');
    });
  });
});
