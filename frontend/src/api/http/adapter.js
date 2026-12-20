/**
 * HTTP API ADAPTER (Phase 5 — Laravel 12 + Sanctum).
 * Switching VITE_API_MODE=http in frontend/.env.local routes all requests here.
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

function getAuthToken() {
  try {
    return window.localStorage.getItem('fantasia_api_token');
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.errors = body.errors;
    throw err;
  }
  return res.json();
}

export const httpAdapter = {
  mode: 'http',
  getHomeData: () => request('/home'),
  getTaxonomy: () => request('/taxonomy'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProductBySlug: (slug) => request(`/products/${encodeURIComponent(slug)}`),
  getProductsBySlugs: (slugs = []) =>
    request(`/products?slugs=${encodeURIComponent(slugs.join(','))}`),
  getProductsByIds: (ids = []) =>
    request(`/products?ids=${encodeURIComponent(ids.join(','))}`),
  getSearchSuggestions: (q) => request(`/products?q=${encodeURIComponent(q)}&perPage=5`),
  validateCoupon: (code, subtotalMinor) =>
    request('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotalMinor }),
    }),
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  trackOrder: (orderNumber) => request(`/orders/track/${encodeURIComponent(orderNumber)}`),
  login: (credentials) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  adminListOrders: () => request('/admin/orders'),
  adminUpdateOrderStatus: (orderId, status) =>
    request(`/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminUpdateVariantStock: (sku, stock) =>
    request(`/admin/variants/${encodeURIComponent(sku)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stock }),
    }),
  adminAuditLogs: () => request('/admin/audit-logs'),
};
