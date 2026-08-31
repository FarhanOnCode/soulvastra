export type OrderLine = {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
};

export type DemoOrder = {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  couponCode?: string;
  address: Record<string, string>;
  items: OrderLine[];
};

export function createOrderNumber() {
  return `SV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
}
