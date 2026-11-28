import { Product, CategoryItem, CatalogSettings, StoreSettings, ImageLibraryItem, Order, OrderAnalytics } from '../types';

const API_BASE = '/api';

export const getAuthToken = (): string | null => {
  return localStorage.getItem('tsv_admin_jwt');
};

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('tsv_admin_jwt', token);
  } else {
    localStorage.removeItem('tsv_admin_jwt');
  }
};

export const getCustomerAuthToken = (): string | null => {
  return localStorage.getItem('tsv_customer_jwt');
};

export const setCustomerAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('tsv_customer_jwt', token);
  } else {
    localStorage.removeItem('tsv_customer_jwt');
  }
};

const customerAuthHeaders = () => {
  const token = getCustomerAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const authHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const safeJson = async (res: Response) => {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch (err) {
    if (!res.ok) {
      throw new Error(`Server returned error ${res.status}: ${res.statusText || 'Unable to connect to backend'}`);
    }
    throw new Error('Invalid response from server.');
  }
};

export const api = {
  // ==========================================
  // AUTH
  // ==========================================
  async login(username: string, password: string) {
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Login failed');
    setAuthToken(data.token);
    return data;
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/admin/me`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error('Not authenticated');
    return safeJson(res);
  },

  async logout() {
    try {
      await fetch(`${API_BASE}/admin/logout`, {
        method: 'POST',
        headers: authHeaders()
      });
    } catch {}
    setAuthToken(null);
  },

  async updateCredentials(payload: { currentPassword: string; newUsername?: string; newPassword?: string; newEmail?: string }) {
    const res = await fetch(`${API_BASE}/admin/credentials`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to update credentials');
    return data;
  },

  // ==========================================
  // PRODUCTS
  // ==========================================
  async getProducts(all = false): Promise<Product[]> {
    const res = await fetch(`${API_BASE}/products${all ? '?all=true' : ''}`, {
      headers: all ? authHeaders() : { 'Content-Type': 'application/json' }
    });
    if (!res.ok) throw new Error('Failed to fetch products');
    return safeJson(res);
  },

  async getProduct(id: string): Promise<Product> {
    const res = await fetch(`${API_BASE}/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    return safeJson(res);
  },

  async createProduct(product: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(product)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to create product');
    return data;
  },

  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(product)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to update product');
    return data;
  },

  async deleteProduct(id: string): Promise<{ success: boolean; deletedId: string }> {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete product');
    return data;
  },

  async reorderProducts(productOrder: string[]): Promise<{ success: boolean; productOrder: string[] }> {
    const res = await fetch(`${API_BASE}/products-order`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ productOrder })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to reorder products');
    return data;
  },

  // ==========================================
  // CATEGORIES
  // ==========================================
  async getCategories(): Promise<CategoryItem[]> {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    return res.json();
  },

  async createCategory(cat: { name: string; slug?: string; description?: string }): Promise<CategoryItem> {
    const res = await fetch(`${API_BASE}/categories`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(cat)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create category');
    return data;
  },

  async updateCategory(id: string, cat: Partial<CategoryItem>): Promise<CategoryItem> {
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(cat)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update category');
    return data;
  },

  async deleteCategory(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete category');
    return data;
  },

  // ==========================================
  // CATALOG APPEARANCE SETTINGS
  // ==========================================
  async getCatalogSettings(): Promise<CatalogSettings> {
    const res = await fetch(`${API_BASE}/catalog-settings`);
    if (!res.ok) throw new Error('Failed to fetch catalog settings');
    return res.json();
  },

  async updateCatalogSettings(settings: Partial<CatalogSettings>): Promise<CatalogSettings> {
    const res = await fetch(`${API_BASE}/catalog-settings`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(settings)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update catalog settings');
    return data;
  },

  // ==========================================
  // STORE SETTINGS
  // ==========================================
  async getStoreSettings(): Promise<StoreSettings> {
    const res = await fetch(`${API_BASE}/settings`);
    if (!res.ok) throw new Error('Failed to fetch store settings');
    return res.json();
  },

  async updateStoreSettings(settings: Partial<StoreSettings>): Promise<StoreSettings> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(settings)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update store settings');
    return data;
  },

  // ==========================================
  // IMAGE UPLOADER & LIBRARY
  // ==========================================
  async uploadPhotos(files: File[]): Promise<{ success: boolean; images: ImageLibraryItem[]; primaryUrl: string }> {
    const token = getAuthToken();
    const formData = new FormData();
    files.forEach(f => formData.append('photos', f));

    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Image upload failed');
    return data;
  },

  async getImageLibrary(): Promise<ImageLibraryItem[]> {
    const res = await fetch(`${API_BASE}/images`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch image library');
    return res.json();
  },

  async deleteImage(filename: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/images/${filename}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete image');
    return data;
  },

  // ==========================================
  // ORDERS & ANALYTICS
  // ==========================================
  async getOrders(params?: { status?: string; date?: string; q?: string }): Promise<Order[]> {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.date) query.append('date', params.date);
    if (params?.q) query.append('q', params.q);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const res = await fetch(`${API_BASE}/orders${queryString}`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch orders');
    return res.json();
  },

  async getOrder(id: string): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders/${id}`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch order');
    return res.json();
  },

  async getOrderAnalytics(): Promise<OrderAnalytics> {
    const res = await fetch(`${API_BASE}/orders/analytics`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch order analytics');
    return res.json();
  },

  async createOrder(order: Partial<Order>): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to place order');
    return data;
  },

  async updateOrderStatus(
    id: string, 
    payload: { orderStatus?: string; paymentStatus?: string; trackingNumber?: string; notes?: string }
  ): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update order');
    return data;
  },

  async deleteOrder(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/orders/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete order');
    return data;
  },

  // ==========================================
  // CUSTOMER PASSWORDLESS OTP AUTH
  // ==========================================
  async sendOtp(email: string): Promise<{ success: boolean; message: string; expiresIn: number }> {
    const res = await fetch(`${API_BASE}/auth/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to send OTP code');
    return data;
  },

  async verifyOtp(email: string, code: string): Promise<{ success: boolean; isNewUser: boolean; token: string; user: any }> {
    const res = await fetch(`${API_BASE}/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code })
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to verify OTP code');
    if (data.token) {
      setCustomerAuthToken(data.token);
    }
    return data;
  },

  async getCustomerProfile() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: customerAuthHeaders()
    });
    if (!res.ok) throw new Error('Not authenticated');
    return safeJson(res);
  },

  async updateCustomerProfile(payload: { name?: string; phone?: string }) {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: customerAuthHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to update profile');
    return data;
  },

  async logoutCustomer() {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: customerAuthHeaders()
      });
    } catch {}
    setCustomerAuthToken(null);
  },

  async getAddresses() {
    const res = await fetch(`${API_BASE}/auth/addresses`, {
      headers: customerAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch addresses');
    return safeJson(res);
  },

  async addAddress(address: any) {
    const res = await fetch(`${API_BASE}/auth/addresses`, {
      method: 'POST',
      headers: customerAuthHeaders(),
      body: JSON.stringify(address)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to add address');
    return data;
  },

  async deleteAddress(id: string) {
    const res = await fetch(`${API_BASE}/auth/addresses/${id}`, {
      method: 'DELETE',
      headers: customerAuthHeaders()
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to delete address');
    return data;
  },

  // ==========================================
  // COUPONS
  // ==========================================
  async validateCoupon(code: string, subtotal: number) {
    const res = await fetch(`${API_BASE}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal })
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Invalid coupon');
    return data;
  },

  // ==========================================
  // PAYMENTS & TRACKING
  // ==========================================
  async initiateRazorpayPayment(orderId: string) {
    const res = await fetch(`${API_BASE}/payments/razorpay/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId })
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to initialize payment');
    return data;
  },

  async verifyRazorpayPayment(payload: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const res = await fetch(`${API_BASE}/payments/razorpay/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Payment verification failed');
    return data;
  },

  async trackOrder(orderNumber: string) {
    const res = await fetch(`${API_BASE}/orders/track/${encodeURIComponent(orderNumber)}`);
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Order tracking not found');
    return data;
  },

  async getPublicConfig() {
    const res = await fetch(`${API_BASE}/config/public`);
    return safeJson(res);
  },

  // ==========================================
  // PINCODE, REVIEWS & WISHLIST
  // ==========================================
  async checkPincode(pincode: string) {
    const res = await fetch(`${API_BASE}/pincode/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pincode })
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Pincode lookup failed');
    return data;
  },

  async getProductReviews(productIdOrSlug: string) {
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(productIdOrSlug)}/reviews`);
    if (!res.ok) return [];
    return safeJson(res);
  },

  async submitReview(productIdOrSlug: string, payload: {
    rating: number;
    title?: string;
    comment: string;
    fitFeedback?: string;
    sizePurchased?: string;
    authorName?: string;
  }) {
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(productIdOrSlug)}/reviews`, {
      method: 'POST',
      headers: customerAuthHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to submit review');
    return data;
  },

  async getWishlist(): Promise<string[]> {
    const res = await fetch(`${API_BASE}/wishlist`, {
      headers: customerAuthHeaders()
    });
    if (!res.ok) return [];
    return safeJson(res);
  },

  async toggleWishlist(productId: string): Promise<{ inWishlist?: boolean; savedLocally?: boolean }> {
    const res = await fetch(`${API_BASE}/wishlist/toggle`, {
      method: 'POST',
      headers: customerAuthHeaders(),
      body: JSON.stringify({ productId })
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to update wishlist');
    return data;
  },

  // ==========================================
  // ADMIN SAAS SUITE
  // ==========================================
  async getAdminCoupons() {
    const res = await fetch(`${API_BASE}/admin/coupons`, { headers: authHeaders() });
    return safeJson(res);
  },

  async createAdminCoupon(coupon: any) {
    const res = await fetch(`${API_BASE}/admin/coupons`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(coupon)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to create coupon');
    return data;
  },

  async updateAdminCoupon(id: string, coupon: any) {
    const res = await fetch(`${API_BASE}/admin/coupons/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(coupon)
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to update coupon');
    return data;
  },

  async deleteAdminCoupon(id: string) {
    const res = await fetch(`${API_BASE}/admin/coupons/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to delete coupon');
    return data;
  },

  async getAdminCustomers() {
    const res = await fetch(`${API_BASE}/admin/customers`, { headers: authHeaders() });
    return safeJson(res);
  },

  async getAdminReviews() {
    const res = await fetch(`${API_BASE}/admin/reviews`, { headers: authHeaders() });
    return safeJson(res);
  },

  async deleteAdminReview(id: string) {
    const res = await fetch(`${API_BASE}/admin/reviews/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to delete review');
    return data;
  },

  async verifyAdminReview(id: string, isVerified: boolean) {
    const res = await fetch(`${API_BASE}/admin/reviews/${id}/verify`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isVerified })
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(data.error || 'Failed to update review status');
    return data;
  },

  async getAdminAuditLogs() {
    const res = await fetch(`${API_BASE}/admin/audit-logs`, { headers: authHeaders() });
    return safeJson(res);
  }
};
