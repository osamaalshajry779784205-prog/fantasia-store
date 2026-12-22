/**
 * Live Laravel 12 + Sanctum HTTP API adapter.
 * Used automatically when VITE_DATA_MODE=api.
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';
const ORIGIN_URL = BASE_URL.replace(/\/api\/?$/, '');
const TOKEN_KEY = 'fantasia_api_token';

function getXsrfCookie() {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function ensureCsrfCookie() {
  if (getXsrfCookie()) return;
  try {
    await fetch(`${ORIGIN_URL}/sanctum/csrf-cookie`, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
  } catch {
    // ignore in unit tests or offline mode
  }
}

export function getApiToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setApiToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest(path, options = {}) {
  const method = (options.method ?? 'GET').toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && typeof window !== 'undefined' && !import.meta.env?.VITEST) {
    await ensureCsrfCookie();
  }
  const token = getApiToken();
  const xsrf = getXsrfCookie();
  const isFormData = options.body instanceof FormData;
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (res.status === 401) {
    setApiToken(null);
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.errors = body.errors ?? null;
    throw err;
  }
  return body;
}

export const httpAdapter = {
  mode: 'api',

  getSettings: () => apiRequest('/settings'),
  getHomeData: () => apiRequest('/home'),
  getTaxonomy: () => apiRequest('/taxonomy'),

  getProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`);
  },

  getProductBySlug: (slug) => apiRequest(`/products/${encodeURIComponent(slug)}`),
  getProductsBySlugs: async (slugs = []) => {
    if (!slugs.length) return [];
    const res = await apiRequest(`/products?perPage=50`);
    const map = new Map((res.items ?? []).map((p) => [p.slug, p]));
    return slugs.map((s) => map.get(s)).filter(Boolean);
  },
  getProductsByIds: async (ids = []) => {
    if (!ids.length) return [];
    const res = await apiRequest(`/products?perPage=50`);
    const map = new Map((res.items ?? []).map((p) => [String(p.id), p]));
    return ids.map((id) => map.get(String(id))).filter(Boolean);
  },
  getSearchSuggestions: async (q) => {
    const res = await apiRequest(`/products?q=${encodeURIComponent(q)}&perPage=5`);
    return { products: res.items ?? [], brands: [], categories: [] };
  },

  validateCoupon: (code, subtotalMinor) =>
    apiRequest('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotalMinor }),
    }),

  // Auth
  register: async (payload) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.token) setApiToken(res.token);
    return res;
  },
  login: async (credentials) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.token) setApiToken(res.token);
    return res;
  },
  me: () => apiRequest('/auth/me'),
  logout: async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setApiToken(null);
    }
  },

  // Customer Cart, Wishlist, Addresses, Orders
  getCart: () => apiRequest('/cart'),
  upsertCartItem: (sku, quantity) =>
    apiRequest('/cart/items', { method: 'POST', body: JSON.stringify({ sku, quantity }) }),
  mergeCart: (items) =>
    apiRequest('/cart/merge', { method: 'POST', body: JSON.stringify({ items }) }),
  getWishlist: () => apiRequest('/wishlist'),
  toggleWishlist: (productId) =>
    apiRequest('/wishlist/toggle', { method: 'POST', body: JSON.stringify({ productId }) }),
  listAddresses: () => apiRequest('/addresses'),
  createAddress: (payload) =>
    apiRequest('/addresses', { method: 'POST', body: JSON.stringify(payload) }),
  deleteAddress: (id) => apiRequest(`/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createOrder: (payload) =>
    apiRequest('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  myOrders: () => apiRequest('/account/orders'),
  trackOrder: (orderNumber) => apiRequest(`/orders/track/${encodeURIComponent(orderNumber)}`),

  // Admin API
  adminDashboard: () => apiRequest('/admin/dashboard'),
  adminListOrders: () => apiRequest('/admin/orders'),
  adminUpdateOrderStatus: (orderId, status) =>
    apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminUpdateVariantStock: (sku, stock) =>
    apiRequest(`/admin/variants/${encodeURIComponent(sku)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stock }),
    }),
  adminUploadImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return apiRequest('/admin/uploads/image', { method: 'POST', body: fd });
  },
  adminUpdateSettings: (settings) =>
    apiRequest('/admin/settings', { method: 'PUT', body: JSON.stringify({ settings }) }),
  adminAuditLogs: () => apiRequest('/admin/audit-logs'),

  // Stage 3 Admin CRUD & Bulk Tools
  adminListProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return apiRequest(`/admin/products${qs ? `?${qs}` : ''}`);
  },
  adminCreateProduct: (payload) =>
    apiRequest('/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateProduct: (id, payload) =>
    apiRequest(`/admin/products/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteProduct: (id) =>
    apiRequest(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminDuplicateProduct: (id) =>
    apiRequest(`/admin/products/${encodeURIComponent(id)}/duplicate`, { method: 'POST' }),
  adminBulkUpdate: (items) =>
    apiRequest('/admin/products/bulk-update', { method: 'POST', body: JSON.stringify({ items }) }),
  adminImportCsv: (csv, dryRun = true) =>
    apiRequest('/admin/products/import-csv', {
      method: 'POST',
      body: JSON.stringify({ csv, dry_run: dryRun }),
    }),
  adminExportCsvUrl: () => `${BASE_URL}/admin/products/export-csv`,

  adminListCategories: () => apiRequest('/admin/categories'),
  adminCreateCategory: (payload) =>
    apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeleteCategory: (id) =>
    apiRequest(`/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  adminListBrands: () => apiRequest('/admin/brands'),
  adminCreateBrand: (payload) =>
    apiRequest('/admin/brands', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeleteBrand: (id) =>
    apiRequest(`/admin/brands/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  adminListBanners: () => apiRequest('/admin/banners'),
  adminCreateBanner: (payload) =>
    apiRequest('/admin/banners', { method: 'POST', body: JSON.stringify(payload) }),
  adminToggleBanner: (id) =>
    apiRequest(`/admin/banners/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
  adminDeleteBanner: (id) =>
    apiRequest(`/admin/banners/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  adminListCoupons: () => apiRequest('/admin/coupons'),
  adminCreateCoupon: (payload) =>
    apiRequest('/admin/coupons', { method: 'POST', body: JSON.stringify(payload) }),
  adminToggleCoupon: (id) =>
    apiRequest(`/admin/coupons/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
  adminDeleteCoupon: (id) =>
    apiRequest(`/admin/coupons/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  adminListCustomers: () => apiRequest('/admin/customers'),
  adminListReviews: () => apiRequest('/admin/reviews'),
  adminModerateReview: (id, status) =>
    apiRequest(`/admin/reviews/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // AI Shopping Assistant
  getAssistantConfig: () => apiRequest('/assistant/config'),
  chatAssistant: (payload) =>
    apiRequest('/assistant/chat', { method: 'POST', body: JSON.stringify(payload) }),
};
