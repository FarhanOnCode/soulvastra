'use client';
import Link from 'next/link';
import '@/app/shop/shop.css';
import { Filter, ChevronDown } from 'lucide-react';
import { use, useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function loadCategory() {
      try {
        const { data: categoryData } = await supabase.from('categories').select('id').eq('slug', slug).single();
        if (categoryData) {
          const { data } = await supabase.from('products').select('*, product_images(image_url)').eq('category_id', categoryData.id).eq('is_published', true);
          if (data && data.length > 0) {
            setProducts(data.map(p => ({
              id: p.slug,
              name: p.name,
              price: p.base_price,
              compareAt: p.compare_at_price,
              image: p.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80',
              isNew: p.is_new_arrival,
              isBestseller: p.is_best_seller
            })));
            setLoading(false);
            return;
          }
        }
      } catch (err) {}
      
      // Fallback dummy products
      setProducts(Array.from({ length: 6 }).map((_, i) => ({
        id: `sv-tee-${i+1}`,
        name: `${slug.toUpperCase()} TEE ${i + 1}`,
        price: 1299,
        compareAt: 1999,
        image: `https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80`,
        isNew: i < 2
      })));
      setLoading(false);
    }
    loadCategory();
  }, [slug, supabase]);

  if (loading) return <div className="container mt-16 mb-16 text-center">Loading category...</div>;

  return (
    <div className="shop-page container mt-8 mb-16">
      <div className="shop-header">
        <h1>{slug.replace(/-/g, ' ').toUpperCase()}</h1>
        <p>{products.length} Products</p>
      </div>
      
      {/* Reusing shop layout */}
      <div className="shop-toolbar">
        <button className="filter-btn-mobile">
          <Filter size={18} /> Filters
        </button>
        <div className="sort-dropdown">
          <span>Sort By <ChevronDown size={16} /></span>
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
              <li><label><input type="radio" name="price" /> Under ₹1000</label></li>
              <li><label><input type="radio" name="price" /> ₹1000 - ₹2000</label></li>
              <li><label><input type="radio" name="price" /> Over ₹2000</label></li>
            </ul>
          </div>
        </aside>
        
        <div className="shop-grid grid grid-cols-3">
          {products.map(p => (
            <Link href={`/product/${p.id}`} key={p.id} className="product-card">
              <div className="product-image-wrapper">
                {p.isNew && <div className="product-badge">NEW</div>}
                <img src={p.image} alt={p.name} className="product-image" />
                <button className="quick-add-btn">QUICK ADD</button>
              </div>
              <div className="product-info">
                <h3>{p.name}</h3>
                <p className="price">₹{p.price} <span className="compare-price">₹{p.compareAt}</span></p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
