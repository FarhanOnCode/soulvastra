'use client';
import Link from 'next/link';
import '@/app/shop/shop.css';
import { Filter, ChevronDown } from 'lucide-react';
import { use, useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

const COLLECTION_IMAGES = [
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=85',
  'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=85',
  'https://images.unsplash.com/photo-1618354691438-25bc04584c23?w=500&q=85',
  'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=500&q=85',
  'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&q=85',
  'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=500&q=85',
];

export default function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [products, setProducts] = useState<any[]>([]);
  const [collectionName, setCollectionName] = useState('');
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        // Try collections table first
        const { data: col } = await supabase
          .from('collections')
          .select('id, name')
          .eq('slug', slug)
          .single();

        if (col) {
          setCollectionName(col.name);
          const { data: prods } = await supabase
            .from('products')
            .select('*, product_images(image_url)')
            .eq('collection_id', col.id)
            .eq('is_published', true);

          if (prods && prods.length > 0) {
            setProducts(prods.map(p => ({
              id: p.slug,
              name: p.name,
              price: p.base_price,
              compareAt: p.compare_at_price,
              image: p.product_images?.[0]?.image_url || COLLECTION_IMAGES[0],
              isNew: p.is_new_arrival,
            })));
            setLoading(false);
            return;
          }
        }

        // Try is_new_arrival / is_best_seller flags for special slugs
        let query = supabase.from('products').select('*, product_images(image_url)').eq('is_published', true);
        if (slug === 'new-arrivals') {
          setCollectionName('New Arrivals');
          query = query.eq('is_new_arrival', true);
        } else if (slug === 'best-sellers') {
          setCollectionName('Best Sellers');
          query = query.eq('is_best_seller', true);
        } else {
          setCollectionName(slug.replace(/-/g, ' '));
        }

        const { data: prods2 } = await query;
        if (prods2 && prods2.length > 0) {
          setProducts(prods2.map(p => ({
            id: p.slug,
            name: p.name,
            price: p.base_price,
            compareAt: p.compare_at_price,
            image: p.product_images?.[0]?.image_url || COLLECTION_IMAGES[0],
            isNew: p.is_new_arrival,
          })));
          setLoading(false);
          return;
        }
      } catch (err) {}

      // Fallback demo products
      const title = slug === 'new-arrivals' ? 'New Arrivals' : slug === 'best-sellers' ? 'Best Sellers' : slug.replace(/-/g, ' ');
      setCollectionName(title);
      setProducts(Array.from({ length: 8 }).map((_, i) => ({
        id: `sv-tee-${i + 1}`,
        name: ['Eclipse Oversized', 'Shinigami', 'Discipline', 'Lone Warrior', 'Rising', 'Focus', 'Ronin', 'Crimson Drop'][i] || `Tee ${i + 1}`,
        price: [1299, 1499, 899, 1699, 1299, 899, 1499, 1299][i] || 1299,
        compareAt: i % 3 === 0 ? 1999 : null,
        image: COLLECTION_IMAGES[i % COLLECTION_IMAGES.length],
        isNew: i < 2,
      })));
      setLoading(false);
    }
    load();
  }, [slug]);

  return (
    <div className="shop-page container mt-8 mb-16">
      <div className="shop-header">
        <div className="shop-header-left">
          <p className="shop-eyebrow">Collection</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,4vw,3.5rem)', fontWeight: 600, letterSpacing: '-0.01em', textTransform: 'none', color: 'var(--off-white)' }}>
            {loading ? '...' : collectionName}
          </h1>
        </div>
        <span className="shop-count">{products.length} Styles</span>
      </div>

      <div className="shop-toolbar">
        <button className="filter-btn-mobile"><Filter size={15} strokeWidth={1.5} /> Filters</button>
        <div className="sort-dropdown">
          <span>Sort: Featured</span><ChevronDown size={14} strokeWidth={1.5} />
        </div>
      </div>

      <div className="shop-layout">
        <aside className="shop-sidebar desktop-only">
          <div className="filter-group">
            <h3>Size</h3>
            <div className="size-grid">
              {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(s => (
                <button key={s} className="size-btn">{s}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <h3>Price</h3>
            <ul>
              {['Under ₹1,000', '₹1,000 – ₹2,000', 'Over ₹2,000'].map(p => (
                <li key={p}><label><input type="radio" name="price" /> {p}</label></li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="shop-grid grid grid-cols-3">
          {loading ? (
            <p style={{ color: 'var(--ash)', gridColumn: '1/-1', padding: '64px', textAlign: 'center' }}>Loading...</p>
          ) : products.length === 0 ? (
            <p style={{ color: 'var(--ash)', gridColumn: '1/-1', padding: '64px', textAlign: 'center' }}>No products in this collection yet.</p>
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
    </div>
  );
}
