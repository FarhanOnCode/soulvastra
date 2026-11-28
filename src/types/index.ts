export type ProductCategory = 
  | 'all'
  | 'oversized-tees'
  | 'graphic-tees'
  | 'hoodies'
  | 'sweatshirts'
  | 'essentials'
  | string;

export interface ProductColor {
  name: string;
  hex: string;
  tagLabel: string;
  texture?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  categoryName: string;
  price: number; // in INR
  compareAtPrice?: number;
  isNew?: boolean;
  isFeatured?: boolean;
  isPublished: boolean;
  isOutOfStock?: boolean;
  outOfStockSizes?: string[];
  sizeStock?: Record<string, number>;
  status?: 'published' | 'draft';
  stock: number;
  description: string;
  fabric: string;
  fit: string;
  weightGsm: number;
  care: string[];
  features: string[];
  sizes: ('XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL')[];
  colors: ProductColor[];
  defaultColor: string;
  tags: string[];
  rating: number;
  reviewsCount: number;
  hangerType?: 'wood' | 'metal' | 'matte-black';
  graphicType?: 'samurai' | 'typography' | 'crest' | 'minimal' | 'distressed-26' | 'phantom';
  
  // Real Uploaded Photographs
  frontImage?: string; // e.g. /uploads/tshirt-front-123.jpg
  backImage?: string;  // e.g. /uploads/tshirt-back-123.jpg
  sideImage?: string;
  detailImages?: string[];
  imageScale?: number; // e.g. 100 for 100%, 90 for 90%
  imageFit?: 'contain' | 'cover';
  orderIndex?: number;
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  description?: string;
  displayOrder: number;
}

export interface CatalogSettings {
  heading: string;
  subtitle: string;
  description: string;
  productOrder: string[];
  railStyle: 'curved' | 'straight';
  defaultCategory: string;
  showStockBadge: boolean;
  imageScale: number;
  imageFit: 'contain' | 'cover';
}

export interface ImageLibraryItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  size: number;
  mimetype: string;
  uploadedAt: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  brandSubtext?: string;
  heroHeadline?: string;
  heroDescription?: string;
  heroBadgeText?: string;
  heroBadgeSub?: string;
  currency: string;
  freeShippingThreshold: number;
  contactEmail: string;
  supportPhone: string;
  address: string;
}

export interface CartItem {
  id: string; // unique item id (productId + size + color)
  product: Product;
  size: string;
  color: string;
  quantity: number;
  title: string;
  price: number;
  thumbnail?: string;
  addedAt?: number;
}

export interface AppliedDiscount {
  code: string;
  percent: number;
}

export interface CartToastInfo {
  id: string;
  title: string;
  price: number;
  size: string;
  color: string;
  thumbnail?: string;
  quantity: number;
}

export interface OrderCustomer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  apartment?: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentMethod = 'razorpay' | 'upi' | 'card' | 'cod';

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  customer: OrderCustomer;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending' | 'cod';
  orderStatus: 'placed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  notes?: string;
}

export interface DailyOrderStat {
  date: string;
  displayDate: string;
  ordersCount: number;
  totalRevenue: number;
  aov: number;
  itemsCount: number;
}

export interface OrderAnalytics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  todayOrdersCount: number;
  todayRevenue: number;
  yesterdayOrdersCount: number;
  yesterdayRevenue: number;
  statusCounts: {
    placed: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
  };
  paymentMethodCounts: {
    upi: number;
    card: number;
    cod: number;
    razorpay: number;
  };
  dailyBreakdown: DailyOrderStat[];
}

export interface AddressItem {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses?: AddressItem[];
  orders?: Order[];
}

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  type: 'percent' | 'fixed';
  percent: number;
  discountAmount: number;
  error?: string;
}

export interface RazorpayOrderData {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  storeName: string;
  description: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  sizePurchased: string;
  fitFeedback: 'true to size' | 'runs oversized' | 'runs small';
}

export interface PincodeResult {
  serviceable: boolean;
  pincode: string;
  state: string;
  region: string;
  isMetro: boolean;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  deliveryDateRange: string;
  codAvailable: boolean;
  prepaidDiscountEligible: boolean;
  carrier: string;
}
