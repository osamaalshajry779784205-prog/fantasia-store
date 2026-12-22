import { describe, it, expect, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../i18n';
import { renderAtRoute } from './renderApp';
import { useCartStore } from '../store/cartStore';
import { useRecentStore } from '../store/recentStore';
import rawProducts from '../../public/products.json';
import { products } from '../api/demo/data/products';
import { parsePriceText } from '../lib/money';

describe('Phase 2 — Home, Catalog, Search, Product, Quiz & Shade Helper', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ar');
    useCartStore.setState({ items: [], wishlist: [] });
    useRecentStore.setState({ viewedSlugs: [], recentSearches: [] });
  });

  it('renders Home sections: banners, featured, best sellers, new arrivals, offers, brands', async () => {
    renderAtRoute('/');
    expect(await screen.findByText('تشكيلة العطور والجمال من فنتازيا ستور')).toBeInTheDocument();
    expect(screen.getAllByText('منتجات مختارة').length).toBeGreaterThan(0);
    expect(screen.getAllByText('الأكثر مبيعاً').length).toBeGreaterThan(0);
    expect(screen.getAllByText('وصل حديثاً').length).toBeGreaterThan(0);
    expect(screen.getAllByText('عروض خاصة').length).toBeGreaterThan(0);
    expect(screen.getByText('العلامات التجارية الرائجة')).toBeInTheDocument();
  });

  it('reads URL filters in Catalog and updates URL when filtering & clearing', async () => {
    const user = userEvent.setup();
    const { router } = renderAtRoute('/catalog?category=perfume&family=woody');
    expect(await screen.findByText(/Dior Homme Parfum/)).toBeInTheDocument();
    expect(screen.getByText(/family: woody/)).toBeInTheDocument();

    const clearBtns = screen.getAllByRole('button', { name: 'مسح الكل' });
    await user.click(clearBtns[0]);
    await waitFor(() => {
      expect(router.state.location.search).toBe('');
    });
  });

  it('shows live search suggestions with Arabic normalization', async () => {
    const user = userEvent.setup();
    renderAtRoute('/search');
    const searchInputs = await screen.findAllByPlaceholderText(/ابحث عن عطر/);
    const pageSearch = searchInputs[searchInputs.length - 1];
    await user.type(pageSearch, 'لوريال');
    expect((await screen.findAllByText(/لوريال/)).length).toBeGreaterThan(0);
  });

  it('renders Perfume Product Page with notes pyramid, cleaned price, and cart add', async () => {
    const user = userEvent.setup();
    renderAtRoute('/p/product-1');

    expect(await screen.findByRole('heading', { name: /Dior Homme Parfum/ })).toBeInTheDocument();
    expect(screen.getAllByText('هرم النوتات العطرية').length).toBeGreaterThan(0);
    expect(screen.getByTestId('product-price')).toHaveTextContent('85,000 ر.ي');

    await user.click(screen.getByTestId('add-to-cart'));
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].sku).toBe('FS-001');
    expect(useRecentStore.getState().viewedSlugs).toContain('product-1');
  });

  it('completes the rule-based Find Your Scent quiz and shows matched perfumes', async () => {
    const user = userEvent.setup();
    renderAtRoute('/quiz');
    expect(await screen.findByText(/قائم على قواعد/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'رجالي' }));
    await user.click(screen.getByRole('button', { name: 'التالي' }));
    await user.click(screen.getByRole('button', { name: 'خشبي' }));
    await user.click(screen.getByRole('button', { name: 'التالي' }));
    await user.click(screen.getByRole('button', { name: 'مساء' }));
    await user.click(screen.getByRole('button', { name: 'التالي' }));
    await user.click(screen.getByRole('button', { name: /ثبات عالٍ/ }));
    await user.click(screen.getByTestId('quiz-submit'));

    expect(await screen.findByText('العطور الأنسب لاختياراتك')).toBeInTheDocument();
    expect(screen.getAllByText(/Dior Homme Parfum/).length).toBeGreaterThan(0);
  });

  it('runs the rule-based Shade & Skin-Type helper', async () => {
    const user = userEvent.setup();
    renderAtRoute('/shade-helper');
    await user.click(await screen.findByTestId('helper-submit'));
    expect(await screen.findByText('المنتجات المرشّحة لبشرتك')).toBeInTheDocument();
    expect(screen.getAllByText(/SKIN1004/).length).toBeGreaterThan(0);
  });

  it('preserves protected fields (name, exact image src, price) for all 24 products in products.json', () => {
    expect(products.length).toBeGreaterThanOrEqual(rawProducts.length);
    rawProducts.forEach((raw, idx) => {
      const p = products[idx];
      expect(p.images[0].src).toBe(raw['product-media__image src']);
      expect(p.variants[0].priceMinor).toBe(parsePriceText(raw.price));
      expect(p.name.ar.length).toBeGreaterThan(0);
    });
  });
});
