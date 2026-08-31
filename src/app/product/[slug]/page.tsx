import '../product.css';
import Link from 'next/link';
import { getStoreProduct, listPublishedProducts } from '@/lib/db';
import ProductView from './ProductView';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getStoreProduct(slug);
  const related = listPublishedProducts().filter((item) => item.slug !== slug).slice(0, 4);

  if (!product || !product.published) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <p style={{ color: 'var(--ash)' }}>Product not found.</p>
        <Link href="/shop" className="btn-primary">Back to Shop</Link>
      </div>
    );
  }

  return <ProductView product={product} related={related} />;
}
