/**
 * DEMO API ADAPTER (Phases 1-4).
 * Clearly marked as demo data. Simulates network latency and provides the exact same
 * interface that src/api/http/adapter.js will implement against Laravel 12 in Phase 5.
 */
import { brands, categories, notes } from './data/taxonomy';
import { products, banners } from './data/products';
import { reviews, coupons } from './data/extras';
import { matchesQuery } from '../../lib/text';

const DEFAULT_LATENCY = Number(import.meta.env.VITE_DEMO_LATENCY_MS ?? 0);

function delay(ms = DEFAULT_LATENCY) {
  if (!import.meta.env.VITE_DEMO_LATENCY_MS || ms <= 0 || import.meta.env.MODE === 'test') {
    return Promise.resolve();
  }
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getMinPrice(product) {
  return Math.min(...product.variants.map((v) => v.priceMinor));
}

function isInStock(product) {
  return product.variants.some((v) => v.stock > 0);
}

export const demoAdapter = {
  mode: 'demo',

  async getSettings() {
    await delay(50);
    return {
      settings: {
        store_name: { ar: 'فنتازيا ستور', en: 'Fantasia Store' },
        theme_primary: '#4a1942',
        theme_sale: '#d97706',
        default_currency: 'YER',
      },
    };
  },

  async getHomeData() {
    await delay();
    return {
      banners,
      categories,
      brands: brands.filter((b) => b.featured),
      featured: products.filter((p) => p.tags.includes('featured')),
      bestSellers: products.filter((p) => p.tags.includes('bestseller')),
      newArrivals: products.filter((p) => p.tags.includes('new')),
      offers: products.filter((p) => p.tags.includes('offer') || p.variants.some((v) => v.compareAtMinor)),
    };
  },

  async getTaxonomy() {
    await delay(100);
    return { brands, categories, notes };
  },

  async getProducts(params = {}) {
    await delay();
    let list = [...products];

    if (params.category) {
      list = list.filter((p) => p.category === params.category);
    }
    if (params.brand) {
      const brandObj = brands.find((b) => b.slug === params.brand || b.id === params.brand);
      if (brandObj) list = list.filter((p) => p.brandId === brandObj.id);
    }
    if (params.q) {
      list = list.filter((p) => {
        const brandObj = brands.find((b) => b.id === p.brandId);
        const hay = [
          p.name.ar, p.name.en,
          p.description.ar, p.description.en,
          brandObj?.name.ar, brandObj?.name.en,
        ].join(' ');
        return matchesQuery(hay, params.q);
      });
    }
    if (params.family) {
      list = list.filter((p) => p.perfume?.family === params.family);
    }
    if (params.gender) {
      list = list.filter((p) => p.perfume?.gender === params.gender);
    }
    if (params.concentration) {
      list = list.filter((p) => p.perfume?.concentration === params.concentration);
    }
    if (params.notes) {
      const wanted = String(params.notes).split(',').filter(Boolean);
      list = list.filter((p) => {
        if (!p.perfume) return false;
        const all = [...p.perfume.notes.top, ...p.perfume.notes.middle, ...p.perfume.notes.base];
        return wanted.some((n) => all.includes(n));
      });
    }
    if (params.skin) {
      list = list.filter((p) => p.cosmetic?.skinTypes.includes(params.skin) || p.cosmetic?.skinTypes.includes('all'));
    }
    if (params.concern) {
      list = list.filter((p) => p.cosmetic?.concerns.includes(params.concern));
    }
    if (params.vegan === 'true' || params.vegan === true) {
      list = list.filter((p) => p.cosmetic?.vegan === true);
    }
    if (params.size) {
      const ml = Number(params.size);
      list = list.filter((p) => p.variants.some((v) => v.sizeMl === ml));
    }
    if (params.minPrice != null && params.minPrice !== '') {
      const min = Number(params.minPrice);
      list = list.filter((p) => getMinPrice(p) >= min);
    }
    if (params.maxPrice != null && params.maxPrice !== '') {
      const max = Number(params.maxPrice);
      list = list.filter((p) => getMinPrice(p) <= max);
    }
    if (params.rating) {
      const r = Number(params.rating);
      list = list.filter((p) => p.rating >= r);
    }
    if (params.inStock === 'true' || params.inStock === true) {
      list = list.filter(isInStock);
    }
    if (params.tag) {
      list = list.filter((p) => p.tags.includes(params.tag));
    }

    switch (params.sort) {
      case 'price_asc':
        list.sort((a, b) => getMinPrice(a) - getMinPrice(b));
        break;
      case 'price_desc':
        list.sort((a, b) => getMinPrice(b) - getMinPrice(a));
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        break;
    }

    const page = Math.max(1, Number(params.page ?? 1));
    const perPage = Math.max(1, Number(params.perPage ?? 12));
    const total = list.length;
    const start = (page - 1) * perPage;
    const items = list.slice(start, start + perPage);

    return {
      items,
      meta: { total, page, perPage, lastPage: Math.max(1, Math.ceil(total / perPage)) },
    };
  },

  async getProductBySlug(slug) {
    await delay();
    const product = products.find((p) => p.slug === slug);
    if (!product) {
      const err = new Error('Product not found');
      err.status = 404;
      throw err;
    }
    const brand = brands.find((b) => b.id === product.brandId) ?? null;
    const productReviews = reviews.filter((r) => r.productId === product.id);
    const related = products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
    const completeTheLook = products
      .filter((p) => p.id !== product.id && p.category !== product.category)
      .slice(0, 3);
    return { product, brand, reviews: productReviews, related, completeTheLook };
  },

  async getProductsBySlugs(slugs = []) {
    await delay(80);
    return slugs.map((s) => products.find((p) => p.slug === s)).filter(Boolean);
  },

  async getProductsByIds(ids = []) {
    await delay(60);
    return ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  },

  async getSearchSuggestions(query) {
    await delay(100);
    if (!query || !query.trim()) return { products: [], brands: [], categories: [] };
    return {
      products: products
        .filter((p) => matchesQuery(`${p.name.ar} ${p.name.en}`, query))
        .slice(0, 5),
      brands: brands
        .filter((b) => matchesQuery(`${b.name.ar} ${b.name.en}`, query))
        .slice(0, 3),
      categories: categories
        .filter((c) => matchesQuery(`${c.name.ar} ${c.name.en}`, query))
        .slice(0, 3),
    };
  },

  async validateCoupon(code, subtotalMinor) {
    await delay(150);
    const normalized = String(code ?? '').trim().toUpperCase();
    const found = coupons.find((c) => c.code === normalized && c.active);
    if (!found) {
      return { valid: false, reason: 'INVALID_CODE' };
    }
    if (subtotalMinor < found.minOrderMinor) {
      return { valid: false, reason: 'MIN_ORDER_NOT_MET', minOrderMinor: found.minOrderMinor };
    }
    const discountMinor =
      found.type === 'percent'
        ? Math.floor((subtotalMinor * found.value) / 100)
        : Math.min(found.valueMinor, subtotalMinor);
    return { valid: true, coupon: found, discountMinor };
  },

  async getAssistantConfig() {
    return {
      assistant: {
        enabled: true,
        mode: 'smart_search',
      },
    };
  },

  async chatAssistant({ message = '', lang = 'ar' }) {
    await delay(120);
    const q = String(message).trim();
    const isEn = lang === 'en';
    const matched = products.filter((p) => {
      const hay = `${p.name.ar} ${p.name.en} ${p.category} ${p.description?.ar ?? ''} ${p.description?.en ?? ''}`;
      return matchesQuery(hay, q);
    });
    const list = (matched.length > 0 ? matched : products).slice(0, 3);
    const cards = list.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      image: p.images?.[0]?.src ?? '',
      sku: p.variants?.[0]?.sku ?? p.id,
      priceMinor: p.variants?.[0]?.priceMinor ?? 0,
      stock: p.variants?.[0]?.stock ?? 0,
    }));
    const text =
      matched.length > 0
        ? isEn
          ? `Found ${cards.length} matching products from our catalog:`
          : `إليك ${cards.length} منتجات مطابقة لبحثك من المتجر:`
        : isEn
          ? 'No exact match found. Here are popular products you may like:'
          : 'لم نجد تطابقاً حرفياً، إليك أبرز المنتجات المتوفرة حالياً:';

    return {
      mode: 'smart_search',
      text,
      products: cards,
      suggestQuiz: /عطر|عطور|perfume|woody|خشب/i.test(q),
    };
  },
};
