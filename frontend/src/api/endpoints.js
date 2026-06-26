import api from "./client";

// ── Auth ─────────────────────────────────────────────
export const authApi = {
  login: (username, password) => api.post("auth/login/", { username, password }),
  signup: (payload) => api.post("auth/signup/", payload),
  me: () => api.get("auth/me/"),
};

// ── Catalog ──────────────────────────────────────────
export const catalogApi = {
  categories: () => api.get("categories/"),
  collections: () => api.get("collections/"),
  products: (params) => api.get("products/", { params }),
  product: (idOrSlug) => api.get(`products/${idOrSlug}/`),
  reviews: (productId) => api.get(`products/${productId}/reviews/`),
  addReview: (productId, payload) => api.post(`products/${productId}/reviews/`, payload),
};

// ── Wishlist ─────────────────────────────────────────
export const wishlistApi = {
  list: () => api.get("wishlist/"),
  add: (productId) => api.post("wishlist/", { product: productId }),
  remove: (itemId) => api.delete(`wishlist/${itemId}/`),
};

// ── Cart ─────────────────────────────────────────────
export const cartApi = {
  get: () => api.get("cart/"),
  upsertItem: (productId, quantity) => api.post("cart/", { product_id: productId, quantity }),
  removeItem: (productId) => api.delete("cart/", { params: { product_id: productId } }),
};

// ── Addresses ────────────────────────────────────────
export const addressApi = {
  list: () => api.get("addresses/"),
  create: (payload) => api.post("addresses/", payload),
  update: (id, payload) => api.patch(`addresses/${id}/`, payload),
  remove: (id) => api.delete(`addresses/${id}/`),
};

// ── Checkout / Orders ────────────────────────────────
export const orderApi = {
  checkout: (payload) => api.post("checkout/", payload),
  list: () => api.get("orders/"),
  detail: (id) => api.get(`orders/${id}/`),
};

// ── Wallet ───────────────────────────────────────────
export const walletApi = {
  get: () => api.get("wallet/"),
};

// ── Referral ─────────────────────────────────────────
export const referralApi = {
  dashboard: () => api.get("referral/dashboard/"),
  tree: () => api.get("referral/tree/"),
};
