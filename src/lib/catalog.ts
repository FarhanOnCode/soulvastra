export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  collection: string;
  description: string;
  price: number;
  compareAt: number | null;
  images: string[];
  hoverImage: string;
  sizes: string[];
  material: string;
  gsm: string;
  fit: string;
  care: string;
  isNew: boolean;
  isBestseller: boolean;
  label: string;
  published?: boolean;
  isFeatured?: boolean;
  createdAt?: string;
  stock?: Record<string, number>;
};

export type Coupon = {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
  discountValue: number;
  minOrderValue: number;
  maxDiscountValue?: number;
};

const IMG = {
  eclipse: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=85',
  shinigami: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=85',
  discipline: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=85',
  warrior: 'https://images.unsplash.com/photo-1618354691438-25bc04584c23?w=800&q=85',
  rising: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=85',
  focus: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&q=85',
  ronin: 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=800&q=85',
  crimson: 'https://images.unsplash.com/photo-1531891570158-e71b35a485bc?w=800&q=85',
};

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export const PRODUCTS: Product[] = [
  {
    id: 'eclipse-oversized',
    slug: 'eclipse-oversized',
    name: 'Eclipse Oversized Tee',
    category: 'Oversized',
    collection: 'eclipse',
    description: 'Dawn of discipline. Heavyweight oversized tee with a high-density eclipse graphic.',
    price: 1999,
    compareAt: 2499,
    images: [IMG.eclipse, IMG.crimson, IMG.shinigami],
    hoverImage: IMG.crimson,
    sizes: SIZES,
    material: '100% Combed Cotton',
    gsm: '240 GSM Heavyweight',
    fit: 'Oversized Drop Shoulder',
    care: 'Machine wash cold, turn inside out. Do not iron on print.',
    isNew: true,
    isBestseller: false,
    label: 'New Drop',
  },
  {
    id: 'shinigami',
    slug: 'shinigami',
    name: 'Shinigami',
    category: 'Oversized',
    collection: 'shadow',
    description: 'Limited drop. A silent mark for those who walk their own path.',
    price: 1899,
    compareAt: null,
    images: [IMG.shinigami, IMG.eclipse, IMG.warrior],
    hoverImage: IMG.rising,
    sizes: SIZES,
    material: '100% Cotton',
    gsm: '240 GSM',
    fit: 'Oversized',
    care: 'Machine wash cold. Turn inside out.',
    isNew: false,
    isBestseller: false,
    label: 'Limited',
  },
  {
    id: 'discipline',
    slug: 'discipline',
    name: 'Discipline',
    category: 'Round Neck',
    collection: 'ronin',
    description: 'Clean type print. Built for everyday training, not one season.',
    price: 1299,
    compareAt: 1699,
    images: [IMG.discipline, IMG.focus, IMG.warrior],
    hoverImage: IMG.focus,
    sizes: SIZES,
    material: '100% Combed Cotton',
    gsm: '220 GSM',
    fit: 'Regular Round Neck',
    care: 'Machine wash cold.',
    isNew: false,
    isBestseller: true,
    label: 'Bestseller',
  },
  {
    id: 'lone-warrior',
    slug: 'lone-warrior',
    name: 'Lone Warrior',
    category: 'Oversized',
    collection: 'shadow',
    description: 'Back graphic of a lone figure. Wear your code, not a trend.',
    price: 1999,
    compareAt: null,
    images: [IMG.warrior, IMG.ronin, IMG.eclipse],
    hoverImage: IMG.ronin,
    sizes: SIZES,
    material: '100% Cotton',
    gsm: '240 GSM',
    fit: 'Oversized Boxy Fit',
    care: 'Machine wash cold, turn inside out.',
    isNew: true,
    isBestseller: false,
    label: 'New Drop',
  },
  {
    id: 'rising',
    slug: 'rising',
    name: 'Rising',
    category: 'Oversized',
    collection: 'eclipse',
    description: 'Red sun graphic on heavyweight cotton. A new drop, a new legacy.',
    price: 1799,
    compareAt: 2199,
    images: [IMG.rising, IMG.eclipse, IMG.crimson],
    hoverImage: IMG.eclipse,
    sizes: SIZES,
    material: '100% Cotton',
    gsm: '240 GSM',
    fit: 'Oversized',
    care: 'Machine wash cold.',
    isNew: true,
    isBestseller: false,
    label: 'New Drop',
  },
  {
    id: 'focus',
    slug: 'focus',
    name: 'Focus',
    category: 'Round Neck',
    collection: 'ronin',
    description: 'Minimal typography. Discipline over noise.',
    price: 1199,
    compareAt: null,
    images: [IMG.focus, IMG.discipline, IMG.warrior],
    hoverImage: IMG.discipline,
    sizes: SIZES,
    material: '100% Combed Cotton',
    gsm: '220 GSM',
    fit: 'Regular Round Neck',
    care: 'Machine wash cold.',
    isNew: false,
    isBestseller: true,
    label: 'Bestseller',
  },
  {
    id: 'ronin',
    slug: 'ronin',
    name: 'Ronin',
    category: 'Oversized',
    collection: 'ronin',
    description: 'Masterless, not aimless. Signature warrior print.',
    price: 1899,
    compareAt: 2299,
    images: [IMG.ronin, IMG.shinigami, IMG.warrior],
    hoverImage: IMG.shinigami,
    sizes: SIZES,
    material: '100% Cotton',
    gsm: '240 GSM',
    fit: 'Oversized Drop Shoulder',
    care: 'Machine wash cold. Do not iron on print.',
    isNew: false,
    isBestseller: true,
    label: 'Bestseller',
  },
  {
    id: 'crimson-drop',
    slug: 'crimson-drop',
    name: 'Crimson Drop',
    category: 'Oversized',
    collection: 'crimson',
    description: 'Blood-red accent graphic. Limited units only.',
    price: 2099,
    compareAt: 2599,
    images: [IMG.crimson, IMG.eclipse, IMG.rising],
    hoverImage: IMG.rising,
    sizes: SIZES,
    material: '100% Cotton',
    gsm: '240 GSM',
    fit: 'Oversized',
    care: 'Wash separately for first wash.',
    isNew: false,
    isBestseller: false,
    label: 'Limited',
  },
  {
    id: 'shadow',
    slug: 'shadow',
    name: 'Shadow',
    category: 'Oversized',
    collection: 'shadow',
    description: 'Black-on-black mark. Made for silent warriors.',
    price: 1699,
    compareAt: null,
    images: [IMG.warrior, IMG.shinigami, IMG.focus],
    hoverImage: IMG.shinigami,
    sizes: SIZES,
    material: '100% Cotton',
    gsm: '240 GSM',
    fit: 'Oversized',
    care: 'Machine wash cold.',
    isNew: false,
    isBestseller: false,
    label: 'Collection',
  },
  {
    id: 'dawn-of-discipline',
    slug: 'dawn-of-discipline',
    name: 'Dawn of Discipline',
    category: 'Round Neck',
    collection: 'eclipse',
    description: 'The Eclipse companion piece. Type-led, heavy cotton.',
    price: 1399,
    compareAt: 1799,
    images: [IMG.discipline, IMG.eclipse, IMG.focus],
    hoverImage: IMG.eclipse,
    sizes: SIZES,
    material: '100% Combed Cotton',
    gsm: '220 GSM',
    fit: 'Regular Round Neck',
    care: 'Machine wash cold.',
    isNew: true,
    isBestseller: false,
    label: 'New Drop',
  },
  {
    id: 'silent-warrior',
    slug: 'silent-warrior',
    name: 'Silent Warrior',
    category: 'Oversized',
    collection: 'crimson',
    description: 'Back print only. No noise on the chest.',
    price: 1899,
    compareAt: null,
    images: [IMG.shinigami, IMG.crimson, IMG.warrior],
    hoverImage: IMG.crimson,
    sizes: SIZES,
    material: '100% Cotton',
    gsm: '240 GSM',
    fit: 'Oversized Boxy Fit',
    care: 'Machine wash cold, turn inside out.',
    isNew: false,
    isBestseller: true,
    label: 'Bestseller',
  },
  {
    id: 'forge',
    slug: 'forge',
    name: 'Forge',
    category: 'Oversized',
    collection: 'crimson',
    description: 'Not every soul is worn. Some are forged.',
    price: 1999,
    compareAt: 2499,
    images: [IMG.rising, IMG.warrior, IMG.eclipse],
    hoverImage: IMG.warrior,
    sizes: SIZES,
    material: '100% Cotton',
    gsm: '240 GSM',
    fit: 'Oversized Drop Shoulder',
    care: 'Machine wash cold. Do not iron on print.',
    isNew: true,
    isBestseller: false,
    label: 'New Drop',
  },
];

export const COUPONS: Coupon[] = [
  { code: 'WELCOME10', discountType: 'PERCENTAGE', discountValue: 10, minOrderValue: 0, maxDiscountValue: 400 },
  { code: 'DROP200', discountType: 'FIXED', discountValue: 200, minOrderValue: 1500 },
  { code: 'FREESHIP', discountType: 'FREE_SHIPPING', discountValue: 0, minOrderValue: 1000 },
];

export const COLLECTIONS = [
  { slug: 'shadow', name: 'SHADOW' },
  { slug: 'ronin', name: 'RONIN' },
  { slug: 'eclipse', name: 'ECLIPSE' },
  { slug: 'crimson', name: 'CRIMSON' },
];

export function listProducts() {
  return PRODUCTS;
}

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
}

export function searchProducts(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return PRODUCTS;
  return PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.collection.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
  );
}

export function productsByCollection(slug: string) {
  if (slug === 'new-arrivals') return PRODUCTS.filter((p) => p.isNew);
  if (slug === 'best-sellers') return PRODUCTS.filter((p) => p.isBestseller);
  return PRODUCTS.filter((p) => p.collection === slug);
}

export function getCoupon(code: string) {
  return COUPONS.find((c) => c.code === code.trim().toUpperCase()) || null;
}

export function applyCoupon(code: string, subtotal: number, shipping: number) {
  const coupon = getCoupon(code);
  if (!coupon) return { ok: false as const, error: 'Invalid or expired coupon code' };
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
