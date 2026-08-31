import './shop.css';
import { listPublishedProducts } from '@/lib/db';
import ShopBrowser from '@/components/shop/ShopBrowser';

export const dynamic = 'force-dynamic';

export default function ShopPage() {
  const products = listPublishedProducts();
  return <ShopBrowser products={products} />;
}
