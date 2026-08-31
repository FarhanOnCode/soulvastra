'use client';
import '@/app/shop/shop.css';
import { Search as SearchIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { searchProducts } from '@/lib/catalog';
import ProductCard from '@/components/shop/ProductCard';

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const products = searchProducts(query);

  return (
    <div className="shop-page container mt-8 mb-16">
      <div className="shop-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
        <p className="shop-eyebrow">Search Results</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem,3vw,2.5rem)', fontWeight: 600, textTransform: 'none' }}>
          {query ? `Results for "${query}"` : 'Search our store'}
        </h1>
        {query && <p style={{ color: 'var(--ash)', marginTop: 8 }}>{products.length} products found</p>}
      </div>

      <div style={{ maxWidth: 600, margin: '32px 0' }}>
        <form action="/search" style={{ position: 'relative' }}>
          <SearchIcon size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--ash)' }} />
          <input type="text" name="q" defaultValue={query} placeholder="Search for products..." style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'var(--black-soft)', border: '1px solid var(--border-color)', color: 'var(--off-white)', fontSize: '1rem' }} />
        </form>
      </div>

      {query && (
        <div className="shop-grid grid grid-cols-3">
          {products.length === 0 ? (
            <p style={{ color: 'var(--ash)', gridColumn: '1/-1', padding: 64, textAlign: 'center' }}>No products match your search.</p>
          ) : products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container mt-16 mb-16 text-center">Loading search...</div>}>
      <SearchResults />
    </Suspense>
  );
}
