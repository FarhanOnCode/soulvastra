'use client';
import '@/app/shop/shop.css';
import { use } from 'react';
import { listProducts } from '@/lib/catalog';
import ProductCard from '@/components/shop/ProductCard';

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const needle = slug.replace(/-/g, ' ');
  const products = listProducts().filter(
    (p) => p.category.toLowerCase() === needle.toLowerCase() || p.collection === slug
  );

  return (
    <div className="shop-page container mt-8 mb-16">
      <div className="shop-header">
        <div className="shop-header-left">
          <p className="shop-eyebrow">Category</p>
          <h1 style={{ fontFamily: 'var(--font-display)', textTransform: 'none' }}>{needle}</h1>
        </div>
        <span className="shop-count">{products.length} Styles</span>
      </div>
      <div className="shop-grid grid grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </div>
  );
}
