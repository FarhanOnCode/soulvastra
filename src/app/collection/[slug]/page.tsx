'use client';
import '@/app/shop/shop.css';
import { use } from 'react';
import { productsByCollection, COLLECTIONS } from '@/lib/catalog';
import ProductCard from '@/components/shop/ProductCard';

export default function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const products = productsByCollection(slug);
  const named = COLLECTIONS.find((c) => c.slug === slug)?.name
    || (slug === 'new-arrivals' ? 'New Arrivals' : slug === 'best-sellers' ? 'Best Sellers' : slug.replace(/-/g, ' '));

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
        ) : products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </div>
  );
}
