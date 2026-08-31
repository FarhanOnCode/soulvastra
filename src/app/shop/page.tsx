import Link from 'next/link';
import './shop.css';
import { Filter, ChevronDown } from 'lucide-react';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export default async function ShopPage() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get(name: string) { return cookieStore.get(name)?.value; } } }
  );

  let products: any[] = [];
  try {
    const { data } = await supabase.from('products').select('*, product_images(image_url)').eq('is_published', true);
    if (data && data.length > 0) {
      products = data.map(p => ({
        id: p.slug,
        name: p.name,
        price: p.base_price,
        compareAt: p.compare_at_price,
        image: p.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80',
        isNew: p.is_new_arrival,
        isBestseller: p.is_best_seller,
      }));
    }
  } catch (err) {}

  if (products.length === 0) {
    const images = [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=85',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=85',
      'https://images.unsplash.com/photo-1618354691438-25bc04584c23?w=500&q=85',
      'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=500&q=85',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&q=85',
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=500&q=85',
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500&q=85',
      'https://images.unsplash.com/photo-1614676471928-2ed0ad1061a4?w=500&q=85',
    ];
    products = Array.from({ length: 12 }).map((_, i) => ({
      id: `sv-tee-${i + 1}`,
      name: ['Eclipse Oversized', 'Shinigami', 'Discipline', 'Lone Warrior', 'Rising', 'Focus', 'Ronin', 'Crimson Drop', 'Shadow', 'Dawn of Discipline', 'Silent Warrior', 'Forge'][i] || `Soul Vastra Tee ${i + 1}`,
      price: [1299, 1499, 899, 1699, 1299, 899, 1499, 1299, 1699, 899, 1299, 1499][i] || 1299,
      compareAt: i % 4 === 0 ? ([1999, 2299, null, 2499][i % 4] || 1999) : null,
      image: images[i % images.length],
      isNew: i < 3,
      isBestseller: [4, 7, 10].includes(i),
    }));
  }

  return (
    <div className="shop-page container">

      {/* Header */}
      <div className="shop-header">
        <div className="shop-header-left">
          <p className="shop-eyebrow">Collection</p>
          <h1>All Products</h1>
        </div>
        <span className="shop-count">{products.length} Styles</span>
      </div>

      {/* Toolbar */}
      <div className="shop-toolbar">
        <button className="filter-btn-mobile">
          <Filter size={15} strokeWidth={1.5} /> Filters
        </button>
        <div className="sort-dropdown">
          <span>Sort: Featured</span>
          <ChevronDown size={14} strokeWidth={1.5} />
        </div>
      </div>

      {/* Layout */}
      <div className="shop-layout">

        {/* Sidebar */}
        <aside className="shop-sidebar desktop-only">
          <div className="filter-group">
            <h3>Category</h3>
            <ul>
              {['Oversized', 'Graphic Tees', 'Minimal', 'Anime', 'Limited'].map(cat => (
                <li key={cat}>
                  <label>
                    <input type="checkbox" />
                    {cat}
                  </label>
                </li>
              ))}
            </ul>
          </div>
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
                <li key={p}>
                  <label>
                    <input type="radio" name="price" />
                    {p}
                  </label>
                </li>
              ))}
            </ul>
          </div>
          <div className="filter-group">
            <h3>Availability</h3>
            <ul>
              <li><label><input type="checkbox" /> In Stock</label></li>
              <li><label><input type="checkbox" /> On Sale</label></li>
              <li><label><input type="checkbox" /> New Arrivals</label></li>
            </ul>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="shop-grid grid grid-cols-3">
          {products.map((p, i) => {
            const hoverImage = i % 2 === 0 
              ? 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=500&q=85'
              : 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500&q=85';

            return (
              <Link href={`/product/${p.id}`} key={p.id} className="product-card">
                <div className="product-image-wrapper">
                  {p.isNew && <div className="product-badge">New</div>}
                  {p.isBestseller && !p.isNew && <div className="product-badge" style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.25)' }}>Best</div>}
                  <div className="card-wishlist">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                  </div>
                  <img src={p.image} alt={p.name} className="product-image primary-img" loading="lazy" />
                  <img src={hoverImage} alt={p.name} className="product-image hover-img" loading="lazy" />
                  <button className="quick-add-btn">Quick Add</button>
                </div>
                <div className="product-info">
                  <p className="product-category">SOUL VASTRA</p>
                  <h3>{p.name}</h3>
                  <p className="price">
                    ₹{p.price.toLocaleString()}
                    {p.compareAt && <span className="compare-price">₹{p.compareAt.toLocaleString()}</span>}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}
