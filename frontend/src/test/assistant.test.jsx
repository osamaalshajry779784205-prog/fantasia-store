import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../i18n';
import { renderAtRoute } from './renderApp';
import { apiClient } from '../api/client';

describe('AI Shopping Assistant Widget', () => {
  beforeEach(async () => {
    window.sessionStorage.clear();
    await i18n.changeLanguage('ar');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens via floating button, renders product cards from data, and closes with Escape key', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    const fab = await screen.findByTestId('assistant-fab');
    await user.click(fab);

    expect(await screen.findByTestId('assistant-panel')).toBeInTheDocument();
    expect(screen.getByTestId('assistant-mode-badge')).toHaveTextContent(/بحث ذكي|Smart Search/i);

    // Click quick suggestion chip
    await user.click(screen.getByRole('button', { name: 'أفكار هدايا' }));

    const cards = await screen.findAllByTestId('assistant-product-card');
    expect(cards.length).toBeGreaterThan(0);

    // Press Escape to close
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByTestId('assistant-panel')).not.toBeInTheDocument();
    });
  });

  it('displays error box and retry button when chat request fails, and supports English LTR', async () => {
    await i18n.changeLanguage('en');
    vi.spyOn(apiClient, 'chatAssistant').mockRejectedValueOnce(new Error('Provider temporarily unavailable'));

    const user = userEvent.setup();
    renderAtRoute('/');

    await user.click(await screen.findByTestId('assistant-fab'));
    expect(document.documentElement.dir).toBe('ltr');

    const input = await screen.findByPlaceholderText('Ask a question...');
    await user.type(input, 'Woody perfume{Enter}');

    const errBox = await screen.findByTestId('assistant-error');
    expect(errBox).toHaveTextContent('Provider temporarily unavailable');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});
