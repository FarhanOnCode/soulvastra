import '@/app/shop/shop.css';
import { productsByCollectionSlug, listCollections } from '@/lib/db';
import { COLLECTIONS } from '@/lib/catalog';
import ProductCard from '@/components/shop/ProductCard';

export const dynamic = 'force-dynamic';

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const products = productsByCollectionSlug(slug);
  const live = listCollections().find((collection) => collection.slug === slug);
  const named =
    live?.name ||
    COLLECTIONS.find((collection) => collection.slug === slug)?.name ||
    (slug === 'new-arrivals' ? 'New Arrivals' : slug === 'best-sellers' ? 'Best Sellers' : slug.replace(/-/g, ' '));

  return (
    <div className="shop-page container mt-8 mb-16">
      <div className="shop-header">
        <div className="shop-header-left">
          <p className="shop-eyebrow">Collection</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,4vw,3.5rem)', fontWeight: 600, textTransform: 'none' }}>
            {named}
          </h1>
        </div>
        <span className="shop-count">{products.length} Styles</span>
      </div>
      <div className="shop-grid grid grid-cols-3">
        {products.length === 0 ? (
          <p style={{ color: 'var(--ash)', gridColumn: '1/-1', padding: 64, textAlign: 'center' }}>No products in this collection yet.</p>
        ) : products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </div>
  );
}
