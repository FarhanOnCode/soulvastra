import { PRODUCTS, COUPONS, COLLECTIONS, type Product, type Coupon } from '@/lib/catalog';
import { createOrderNumber, type DemoOrder, type OrderLine } from '@/lib/types';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || `item-${Date.now()}`;
}

export type StoreProduct = Product & {
  published: boolean;
  isFeatured: boolean;
  createdAt: string;
  stock: Record<string, number>;
};

export type StoreCoupon = Coupon & {
  id: string;
  is_active: boolean;
  created_at: string;
};

export type StoreCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
  created_at: string;
};

export type StoreCollection = StoreCategory;

export type StoreReview = {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  review_text: string;
  is_approved: boolean;
  is_featured: boolean;
  created_at: string;
};

export type StoreCustomer = {
  id: string;
  name: string;
  email: string;
  orders: number;
  total_spent: number;
  joined: string;
};

export type StoreSettings = {
  taxRate: number;
  currency: string;
  maintenanceMode: boolean;
};

export type ShippingSettings = {
  standardRate: number;
  expressRate: number;
  freeShippingThreshold: number;
};

export type StoreInfo = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

export type HomepageHero = {
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
};

export type AdminProfile = {
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
};

type Store = {
  products: StoreProduct[];
  coupons: StoreCoupon[];
  categories: StoreCategory[];
  collections: StoreCollection[];
  orders: DemoOrder[];
  reviews: StoreReview[];
  customers: StoreCustomer[];
  settings: StoreSettings;
  shipping: ShippingSettings;
  storeInfo: StoreInfo;
  homepage: HomepageHero;
  adminProfile: AdminProfile;
};

function seedProduct(product: Product, index: number): StoreProduct {
  return {
    ...clone(product),
    published: true,
    isFeatured: product.isBestseller || product.isNew,
    createdAt: new Date(Date.now() - index * 36e5 * 18).toISOString(),
    stock: {
      S: 16 + (index % 8),
      M: 34 + (index % 12),
      L: 28 + (index % 7),
      XL: 14 + (index % 5),
      XXL: 8 + (index % 4),
    },
  };
}

function seed(): Store {
  const products = PRODUCTS.map(seedProduct);
  const eclipse = products.find((p) => p.slug === 'eclipse-oversized') || products[0];
  const discipline = products.find((p) => p.slug === 'discipline') || products[1];
  const warrior = products.find((p) => p.slug === 'lone-warrior') || products[2];

  const customers: StoreCustomer[] = [
    { id: 'cust-1', name: 'Aryan Sharma', email: 'aryan@example.com', orders: 2, total_spent: 3298, joined: '2026-01-15' },
    { id: 'cust-2', name: 'Neha Patel', email: 'neha@example.com', orders: 1, total_spent: 2598, joined: '2026-03-02' },
    { id: 'cust-3', name: 'Rahul Kumar', email: 'rahul@example.com', orders: 1, total_spent: 1899, joined: '2026-04-21' },
    { id: 'cust-4', name: 'Demo Customer', email: 'customer@soulvastra.demo', orders: 0, total_spent: 0, joined: '2026-06-01' },
  ];

  const orders: DemoOrder[] = [
    {
      id: 'ord-seed-1',
      orderNumber: 'SV-2026-10482',
      createdAt: new Date(Date.now() - 36e5 * 6).toISOString(),
      status: 'PROCESSING',
      paymentMethod: 'UPI',
      paymentStatus: 'PAID',
      subtotal: 1999,
      shipping: 0,
      discount: 0,
      total: 1999,
      couponCode: '',
      address: { email: 'aryan@example.com', firstName: 'Aryan', lastName: 'Sharma', phone: '9876543210', address: '12 Marine Drive', city: 'Mumbai', state: 'MH', pin: '400001' },
      items: [{ id: `${eclipse.slug}-M`, productId: eclipse.slug, name: eclipse.name, price: eclipse.price, image: eclipse.images[0], size: 'M', quantity: 1 }],
    },
    {
      id: 'ord-seed-2',
      orderNumber: 'SV-2026-10481',
      createdAt: new Date(Date.now() - 36e5 * 20).toISOString(),
      status: 'SHIPPED',
      paymentMethod: 'Card',
      paymentStatus: 'PAID',
      subtotal: 2598,
      shipping: 0,
      discount: 0,
      total: 2598,
      couponCode: '',
      address: { email: 'neha@example.com', firstName: 'Neha', lastName: 'Patel', phone: '9988776655', address: '88 CG Road', city: 'Ahmedabad', state: 'GJ', pin: '380009' },
      items: [
        { id: `${discipline.slug}-L`, productId: discipline.slug, name: discipline.name, price: discipline.price, image: discipline.images[0], size: 'L', quantity: 1 },
        { id: `${eclipse.slug}-S`, productId: eclipse.slug, name: eclipse.name, price: eclipse.price, image: eclipse.images[0], size: 'S', quantity: 1 },
      ],
    },
    {
      id: 'ord-seed-3',
      orderNumber: 'SV-2026-10480',
      createdAt: new Date(Date.now() - 36e5 * 48).toISOString(),
      status: 'DELIVERED',
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'PAID',
      subtotal: 1899,
      shipping: 0,
      discount: 0,
      total: 1899,
      couponCode: '',
      address: { email: 'rahul@example.com', firstName: 'Rahul', lastName: 'Kumar', phone: '9123456789', address: '4 MG Road', city: 'Bengaluru', state: 'KA', pin: '560001' },
      items: [{ id: `${warrior.slug}-XL`, productId: warrior.slug, name: warrior.name, price: warrior.price, image: warrior.images[0], size: 'XL', quantity: 1 }],
    },
  ];

  return {
    products,
    coupons: COUPONS.map((coupon, index) => ({
      ...coupon,
      id: `coupon-${index + 1}`,
      is_active: true,
      created_at: new Date(Date.now() - index * 864e5).toISOString(),
    })),
    categories: [
      { id: 'cat-oversized', name: 'Oversized', slug: 'oversized', description: 'Drop-shoulder heavyweight tees', is_active: true, created_at: new Date().toISOString() },
      { id: 'cat-round-neck', name: 'Round Neck', slug: 'round-neck', description: 'Classic everyday fits', is_active: true, created_at: new Date().toISOString() },
    ],
    collections: COLLECTIONS.map((col, index) => ({
      id: `col-${col.slug}`,
      name: col.name,
      slug: col.slug,
      description: `${col.name} drop`,
      is_active: true,
      created_at: new Date(Date.now() - index * 864e5).toISOString(),
    })),
    orders,
    reviews: [
      { id: 'rev-1', productId: eclipse.id, productName: eclipse.name, customerName: 'Aryan Sharma', customerEmail: 'aryan@example.com', rating: 5, review_text: 'Heavy cotton, print holds up. Worth the drop.', is_approved: true, is_featured: true, created_at: new Date(Date.now() - 864e5 * 4).toISOString() },
      { id: 'rev-2', productId: discipline.id, productName: discipline.name, customerName: 'Neha Patel', customerEmail: 'neha@example.com', rating: 4, review_text: 'Clean fit. Size M is true oversized.', is_approved: true, is_featured: false, created_at: new Date(Date.now() - 864e5 * 2).toISOString() },
      { id: 'rev-3', productId: warrior.id, productName: warrior.name, customerName: 'Rahul Kumar', customerEmail: 'rahul@example.com', rating: 5, review_text: 'Back graphic is insane. Waiting for the next drop.', is_approved: false, is_featured: false, created_at: new Date(Date.now() - 36e5 * 8).toISOString() },
    ],
    customers,
    settings: { taxRate: 0, currency: 'INR', maintenanceMode: false },
    shipping: { standardRate: 100, expressRate: 250, freeShippingThreshold: 999 },
    storeInfo: {
      name: 'The Soul Vastra',
      email: 'hello@soulvastra.demo',
      phone: '+91 98765 43210',
      address: 'Mumbai, India',
    },
    homepage: {
      title: 'WEAR YOUR\nLEGACY.',
      subtitle: 'Premium streetwear inspired by discipline, strength and individuality.',
      ctaText: 'Shop Collection',
      ctaLink: '/shop',
      imageUrl: 'https://images.unsplash.com/photo-1478760329108-d9ea8f6c3c3d?w=1800&q=85',
    },
    adminProfile: {
      email: 'admin@soulvastra.demo',
      first_name: 'Store',
      last_name: 'Admin',
      phone: '+91 90000 00000',
    },
  };
}

const globalStore = globalThis as typeof globalThis & { __soulVastraStore?: Store };

function getStore(): Store {
  if (!globalStore.__soulVastraStore) {
    globalStore.__soulVastraStore = seed();
  }
  return globalStore.__soulVastraStore;
}

export function listPublishedProducts() {
  return getStore().products.filter((product) => product.published);
}

export function listAllProducts() {
  return getStore().products;
}

export function getStoreProduct(slugOrId: string) {
  return getStore().products.find((product) => product.slug === slugOrId || product.id === slugOrId) || null;
}

export function searchStoreProducts(query: string) {
  const needle = query.trim().toLowerCase();
  const products = listPublishedProducts();
  if (!needle) return products;
  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(needle) ||
      product.category.toLowerCase().includes(needle) ||
      product.collection.toLowerCase().includes(needle) ||
      product.description.toLowerCase().includes(needle)
  );
}

export function productsByCollectionSlug(slug: string) {
  const products = listPublishedProducts();
  if (slug === 'new-arrivals') return products.filter((product) => product.isNew);
  if (slug === 'best-sellers') return products.filter((product) => product.isBestseller);
  return products.filter((product) => product.collection === slug);
}

export function createProduct(input: Partial<StoreProduct>): StoreProduct {
  const store = getStore();
  const name = input.name?.trim() || 'Untitled Tee';
  let slug = slugify(input.slug || name);
  if (store.products.some((product) => product.slug === slug)) slug = `${slug}-${Date.now().toString().slice(-4)}`;
  const sizes = input.sizes?.length ? input.sizes : SIZES;
  const stock: Record<string, number> = {};
  for (const size of sizes) stock[size] = Number(input.stock?.[size] ?? 0);
  const images = input.images?.filter(Boolean).length
    ? input.images
    : ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=85'];
  const product: StoreProduct = {
    id: input.id || crypto.randomUUID(),
    slug,
    name,
    category: input.category || 'Oversized',
    collection: input.collection || 'shadow',
    description: input.description || '',
    price: Number(input.price) || 0,
    compareAt: input.compareAt == null || Number.isNaN(Number(input.compareAt)) ? null : Number(input.compareAt),
    images,
    hoverImage: input.hoverImage || images[1] || images[0],
    sizes,
    material: input.material || '100% Cotton',
    gsm: input.gsm || '240 GSM',
    fit: input.fit || 'Oversized',
    care: input.care || 'Machine wash cold. Turn inside out.',
    isNew: Boolean(input.isNew),
    isBestseller: Boolean(input.isBestseller),
    label: input.label || (input.published === false ? 'Draft' : 'New Drop'),
    published: input.published !== false,
    isFeatured: Boolean(input.isFeatured),
    createdAt: new Date().toISOString(),
    stock,
  };
  store.products.unshift(product);
  return product;
}

export function updateProduct(id: string, patch: Partial<StoreProduct>) {
  const store = getStore();
  const index = store.products.findIndex((product) => product.id === id || product.slug === id);
  if (index < 0) return null;
  const current = store.products[index];
  const next: StoreProduct = {
    ...current,
    ...patch,
    id: current.id,
    createdAt: current.createdAt,
    price: patch.price != null ? Number(patch.price) : current.price,
    compareAt: patch.compareAt === undefined ? current.compareAt : patch.compareAt == null ? null : Number(patch.compareAt),
    stock: { ...current.stock, ...(patch.stock || {}) },
  };
  if (patch.sizes?.length) {
    const stock: Record<string, number> = {};
    for (const size of patch.sizes) stock[size] = Number(next.stock[size] ?? 0);
    next.sizes = patch.sizes;
    next.stock = stock;
  }
  store.products[index] = next;
  return next;
}

export function deleteProduct(id: string) {
  const store = getStore();
  const before = store.products.length;
  store.products = store.products.filter((product) => product.id !== id && product.slug !== id);
  return store.products.length < before;
}

export function listCoupons() {
  return getStore().coupons;
}

export function upsertCoupon(payload: Partial<StoreCoupon> & { code: string }) {
  const store = getStore();
  const code = payload.code.trim().toUpperCase();
  const existing = payload.id
    ? store.coupons.find((coupon) => coupon.id === payload.id)
    : store.coupons.find((coupon) => coupon.code === code);
  if (existing) {
    Object.assign(existing, {
      code,
      discountType: payload.discountType || existing.discountType,
      discountValue: Number(payload.discountValue ?? existing.discountValue),
      minOrderValue: Number(payload.minOrderValue ?? existing.minOrderValue),
      maxDiscountValue: payload.maxDiscountValue ?? existing.maxDiscountValue,
      is_active: payload.is_active ?? existing.is_active,
    });
    return existing;
  }
  const coupon: StoreCoupon = {
    id: crypto.randomUUID(),
    code,
    discountType: payload.discountType || 'PERCENTAGE',
    discountValue: Number(payload.discountValue || 0),
    minOrderValue: Number(payload.minOrderValue || 0),
    maxDiscountValue: payload.maxDiscountValue,
    is_active: payload.is_active !== false,
    created_at: new Date().toISOString(),
  };
  store.coupons.unshift(coupon);
  return coupon;
}

export function deleteCoupon(id: string) {
  const store = getStore();
  const before = store.coupons.length;
  store.coupons = store.coupons.filter((coupon) => coupon.id !== id && coupon.code !== id);
  return store.coupons.length < before;
}

export function applyStoreCoupon(code: string, subtotal: number, shipping: number) {
  const coupon = getStore().coupons.find((item) => item.code === code.trim().toUpperCase());
  if (!coupon || !coupon.is_active) return { ok: false as const, error: 'Invalid or expired coupon code' };
  if (subtotal < coupon.minOrderValue) {
    return { ok: false as const, error: `Minimum order of ₹${coupon.minOrderValue} required` };
  }
  let discount = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discount = Math.floor(subtotal * (coupon.discountValue / 100));
    if (coupon.maxDiscountValue) discount = Math.min(discount, coupon.maxDiscountValue);
  } else if (coupon.discountType === 'FIXED') {
    discount = coupon.discountValue;
  } else {
    discount = shipping;
  }
  return { ok: true as const, coupon, discount };
}

function upsertCustomerFromOrder(order: DemoOrder) {
  const store = getStore();
  const email = (order.address.email || '').trim().toLowerCase();
  if (!email) return;
  const name = `${order.address.firstName || ''} ${order.address.lastName || ''}`.trim() || 'Guest';
  const existing = store.customers.find((customer) => customer.email.toLowerCase() === email);
  if (existing) {
    existing.orders += 1;
    existing.total_spent += order.total;
    if (!existing.name || existing.name === 'Guest') existing.name = name;
    return;
  }
  store.customers.unshift({
    id: crypto.randomUUID(),
    name,
    email,
    orders: 1,
    total_spent: order.total,
    joined: order.createdAt.slice(0, 10),
  });
}

export function placeOrder(input: {
  items: Array<{ productId: string; size?: string; quantity?: number; name?: string; image?: string }>;
  couponCode?: string;
  paymentMethod?: string;
  address?: Record<string, string>;
  demoPaid?: boolean;
}): { ok: true; order: DemoOrder } | { ok: false; error: string; status: number } {
  const store = getStore();
  if (store.settings.maintenanceMode) {
    return { ok: false, error: 'Store is in maintenance mode. Checkout is temporarily disabled.', status: 503 };
  }
  const rawItems = Array.isArray(input.items) ? input.items : [];
  if (rawItems.length === 0) return { ok: false, error: 'Cart is empty', status: 400 };

  const paymentMethod = input.paymentMethod || 'UPI';
  if (paymentMethod !== 'Cash on Delivery' && !input.demoPaid) {
    return { ok: false, error: 'Payment is required before placing this order.', status: 402 };
  }

  const priced: OrderLine[] = [];
  for (const item of rawItems) {
    const product = getStoreProduct(item.productId);
    if (!product || !product.published) {
      return { ok: false, error: `Product not found: ${item.productId}`, status: 400 };
    }
    const size = item.size || 'M';
    const quantity = Math.max(1, Number(item.quantity) || 1);
    const available = product.stock[size] ?? 0;
    if (available < quantity) {
      return { ok: false, error: `${product.name} (${size}) has only ${available} left.`, status: 409 };
    }
    priced.push({
      id: `${product.slug}-${size}`,
      productId: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] || item.image || '',
      size,
      quantity,
    });
  }

  const subtotal = priced.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const threshold = store.shipping.freeShippingThreshold;
  const baseShipping = subtotal >= threshold ? 0 : store.shipping.standardRate;
  let discount = 0;
  let couponCode = '';
  if (input.couponCode) {
    const result = applyStoreCoupon(input.couponCode, subtotal, baseShipping);
    if (result.ok) {
      discount = result.discount;
      couponCode = result.coupon.code;
    }
  }
  const shippingAmount = paymentMethod === 'Cash on Delivery' ? baseShipping + 50 : baseShipping;
  const total = Math.max(0, subtotal + shippingAmount - discount);

  for (const item of priced) {
    const product = getStoreProduct(item.productId);
    if (!product) continue;
    product.stock[item.size] = Math.max(0, (product.stock[item.size] ?? 0) - item.quantity);
  }

  const order: DemoOrder = {
    id: crypto.randomUUID(),
    orderNumber: createOrderNumber(),
    createdAt: new Date().toISOString(),
    status: 'PROCESSING',
    paymentMethod,
    paymentStatus: paymentMethod === 'Cash on Delivery' ? 'PENDING' : 'PAID',
    subtotal,
    shipping: shippingAmount,
    discount,
    total,
    couponCode,
    address: input.address || {},
    items: priced,
  };
  store.orders.unshift(order);
  upsertCustomerFromOrder(order);
  return { ok: true, order };
}

export function listOrders() {
  return getStore().orders;
}

export function getOrder(id: string) {
  return getStore().orders.find((order) => order.id === id || order.orderNumber === id) || null;
}

export function updateOrderStatus(id: string, status: string) {
  const order = getOrder(id);
  if (!order) return null;
  const previous = order.status;
  order.status = status;
  if (status === 'DELIVERED' && order.paymentMethod === 'Cash on Delivery') {
    order.paymentStatus = 'PAID';
  }
  if (status === 'CANCELLED' && previous !== 'CANCELLED') {
    for (const item of order.items) {
      const product = getStoreProduct(item.productId);
      if (!product) continue;
      product.stock[item.size] = (product.stock[item.size] ?? 0) + item.quantity;
    }
  }
  return order;
}

export function listInventory() {
  return getStore().products.flatMap((product) =>
    product.sizes.map((size) => ({
      id: `${product.id}::${size}`,
      productId: product.id,
      productName: product.name,
      sku: `${product.slug.toUpperCase()}-${size}`,
      size,
      stock_quantity: product.stock[size] ?? 0,
      originalStock: product.stock[size] ?? 0,
      low_stock_threshold: 15,
    }))
  );
}

export function updateStock(variantId: string, quantity: number) {
  const [productId, size] = variantId.split('::');
  const product = getStoreProduct(productId);
  if (!product || !size) return null;
  product.stock[size] = Math.max(0, Number(quantity) || 0);
  return {
    id: variantId,
    productId: product.id,
    productName: product.name,
    sku: `${product.slug.toUpperCase()}-${size}`,
    size,
    stock_quantity: product.stock[size],
    originalStock: product.stock[size],
    low_stock_threshold: 15,
  };
}

export function listCustomers() {
  return getStore().customers;
}

export function listCategories() {
  return getStore().categories;
}

export function upsertCategory(payload: Partial<StoreCategory> & { name: string }) {
  const store = getStore();
  const existing = payload.id ? store.categories.find((item) => item.id === payload.id) : undefined;
  if (existing) {
    Object.assign(existing, {
      name: payload.name,
      slug: slugify(payload.slug || payload.name),
      description: payload.description ?? existing.description,
      is_active: payload.is_active ?? existing.is_active,
    });
    return existing;
  }
  const category: StoreCategory = {
    id: crypto.randomUUID(),
    name: payload.name,
    slug: slugify(payload.slug || payload.name),
    description: payload.description || '',
    is_active: payload.is_active !== false,
    created_at: new Date().toISOString(),
  };
  store.categories.push(category);
  return category;
}

export function deleteCategory(id: string) {
  const store = getStore();
  const before = store.categories.length;
  store.categories = store.categories.filter((item) => item.id !== id);
  return store.categories.length < before;
}

export function listCollections() {
  return getStore().collections;
}

export function upsertCollection(payload: Partial<StoreCollection> & { name: string }) {
  const store = getStore();
  const existing = payload.id ? store.collections.find((item) => item.id === payload.id) : undefined;
  if (existing) {
    Object.assign(existing, {
      name: payload.name,
      slug: slugify(payload.slug || payload.name),
      description: payload.description ?? existing.description,
      is_active: payload.is_active ?? existing.is_active,
    });
    return existing;
  }
  const collection: StoreCollection = {
    id: crypto.randomUUID(),
    name: payload.name,
    slug: slugify(payload.slug || payload.name),
    description: payload.description || '',
    is_active: payload.is_active !== false,
    created_at: new Date().toISOString(),
  };
  store.collections.push(collection);
  return collection;
}

export function deleteCollection(id: string) {
  const store = getStore();
  const before = store.collections.length;
  store.collections = store.collections.filter((item) => item.id !== id);
  return store.collections.length < before;
}

export function listReviews() {
  return getStore().reviews;
}

export function updateReview(id: string, patch: Partial<StoreReview>) {
  const review = getStore().reviews.find((item) => item.id === id);
  if (!review) return null;
  Object.assign(review, patch);
  return review;
}

export function deleteReview(id: string) {
  const store = getStore();
  const before = store.reviews.length;
  store.reviews = store.reviews.filter((item) => item.id !== id);
  return store.reviews.length < before;
}

export function getSettings() {
  return getStore().settings;
}

export function updateSettings(patch: Partial<StoreSettings>) {
  Object.assign(getStore().settings, patch);
  return getStore().settings;
}

export function getShipping() {
  return getStore().shipping;
}

export function updateShipping(patch: Partial<ShippingSettings>) {
  const shipping = getStore().shipping;
  if (patch.standardRate != null) shipping.standardRate = Number(patch.standardRate);
  if (patch.expressRate != null) shipping.expressRate = Number(patch.expressRate);
  if (patch.freeShippingThreshold != null) shipping.freeShippingThreshold = Number(patch.freeShippingThreshold);
  return shipping;
}

export function getStoreInfo() {
  return getStore().storeInfo;
}

export function updateStoreInfo(patch: Partial<StoreInfo>) {
  Object.assign(getStore().storeInfo, patch);
  return getStore().storeInfo;
}

export function getHomepage() {
  return getStore().homepage;
}

export function updateHomepage(patch: Partial<HomepageHero>) {
  Object.assign(getStore().homepage, patch);
  return getStore().homepage;
}

export function getAdminProfile() {
  return getStore().adminProfile;
}

export function updateAdminProfile(patch: Partial<AdminProfile>) {
  Object.assign(getStore().adminProfile, patch);
  return getStore().adminProfile;
}

export function getStats() {
  const store = getStore();
  const revenue = store.orders
    .filter((order) => order.status !== 'CANCELLED')
    .reduce((sum, order) => sum + order.total, 0);
  const lowStock = listInventory().filter((item) => item.stock_quantity > 0 && item.stock_quantity < item.low_stock_threshold).length;
  return {
    totalRevenue: revenue,
    totalOrders: store.orders.length,
    totalCustomers: store.customers.length,
    lowStock,
    recentOrders: store.orders.slice(0, 6).map((order) => ({
      id: order.id,
      order_number: order.orderNumber,
      customer: `${order.address.firstName || ''} ${order.address.lastName || ''}`.trim() || order.address.email || 'Guest',
      date: order.createdAt.slice(0, 10),
      status: order.status,
      total: order.total,
    })),
  };
}

export function getCheckoutConfig() {
  const store = getStore();
  return {
    shipping: store.shipping,
    settings: store.settings,
    storeInfo: store.storeInfo,
  };
}
