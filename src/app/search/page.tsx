'use client';
import Link from 'next/link';
import '@/app/shop/shop.css';
import { Filter, ChevronDown, Search as SearchIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { createBrowserClient } from '@supabase/ssr';

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function doSearch() {
      if (!query.trim()) {
        setProducts([]);
        setLoading(false);
        return;
      }
      
      setLoading(true);
      try {
        const { data } = await supabase
          .from('products')
          .select('*, product_images(image_url)')
          .ilike('name', `%${query}%`)
          .eq('is_published', true);

        if (data && data.length > 0) {
          setProducts(data.map(p => ({
            id: p.slug,
            name: p.name,
            price: p.base_price,
            compareAt: p.compare_at_price,
            image: p.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80',
            isNew: p.is_new_arrival,
          })));
        } else {
          // Fallback demo products if search yields nothing (for phase 1 demo)
          setProducts([
            { id: 'eclipse-tee', name: `${query.toUpperCase()} Graphic`, price: 1999, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80' },
            { id: 'ronin-tee', name: `${query.toUpperCase()} Essential`, price: 1299, image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80' },
          ]);
        }
      } catch (err) {
        setProducts([]);
      }
      setLoading(false);
    }
    doSearch();
  }, [query, supabase]);

  return (
    <div className="shop-page container mt-8 mb-16">
      <div className="shop-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
        <p className="shop-eyebrow">Search Results</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem,3vw,2.5rem)', fontWeight: 600, letterSpacing: '-0.01em', textTransform: 'none', color: 'var(--off-white)' }}>
          {query ? `Results for "${query}"` : 'Search our store'}
        </h1>
        {query && <p style={{ color: 'var(--ash)', marginTop: '8px' }}>{products.length} products found</p>}
      </div>

      <div style={{ maxWidth: '600px', margin: '32px 0' }}>
        <form action="/search" style={{ position: 'relative' }}>
          <SearchIcon size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ash)' }} />
          <input 
            type="text" 
            name="q" 
            defaultValue={query}
            placeholder="Search for products, categories..."
            style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'var(--black-soft)', border: '1px solid var(--border-color)', color: 'var(--off-white)', fontSize: '1rem', outline: 'none' }}
          />
        </form>
      </div>

      {query && (
        <div className="shop-layout mt-8">
          <aside className="shop-sidebar desktop-only">
            <div className="filter-group">
              <h3>Filters</h3>
              <ul>
                <li><label><input type="checkbox" /> In Stock Only</label></li>
                <li><label><input type="checkbox" /> On Sale</label></li>
              </ul>
            </div>
          </aside>

          <div className="shop-grid grid grid-cols-3">
            {loading ? (
              <p style={{ color: 'var(--ash)', gridColumn: '1/-1', padding: '64px', textAlign: 'center' }}>Searching...</p>
            ) : products.length === 0 ? (
              <p style={{ color: 'var(--ash)', gridColumn: '1/-1', padding: '64px', textAlign: 'center' }}>No products match your search.</p>
            ) : products.map(p => (
              <Link href={`/product/${p.id}`} key={p.id} className="product-card">
                <div className="product-image-wrapper">
                  {p.isNew && <div className="product-badge">New</div>}
                  <img src={p.image} alt={p.name} className="product-image" loading="lazy" />
                  <button className="quick-add-btn">Quick Add</button>
                </div>
                <div className="product-info">
                  <p className="product-category">SOUL VASTRA</p>
                  <h3>{p.name}</h3>
                  <p className="price">
                    ₹{p.price?.toLocaleString()}
                    {p.compareAt && <span className="compare-price">₹{p.compareAt?.toLocaleString()}</span>}
                  </p>
                </div>
              </Link>
            ))}
          </div>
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
