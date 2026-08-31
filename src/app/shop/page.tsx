import './shop.css';
import { Filter, ChevronDown } from 'lucide-react';
import { listProducts } from '@/lib/catalog';
import ProductCard from '@/components/shop/ProductCard';

export default function ShopPage() {
  const products = listProducts();

  return (
    <div className="shop-page container">
      <div className="shop-header">
        <div className="shop-header-left">
          <p className="shop-eyebrow">Collection</p>
          <h1>All Products</h1>
        </div>
        <span className="shop-count">{products.length} Styles</span>
      </div>

      <div className="shop-toolbar">
        <button className="filter-btn-mobile">
          <Filter size={15} strokeWidth={1.5} /> Filters
        </button>
        <div className="sort-dropdown">
          <span>Sort: Featured</span>
          <ChevronDown size={14} strokeWidth={1.5} />
        </div>
      </div>

      <div className="shop-layout">
        <aside className="shop-sidebar desktop-only">
          <div className="filter-group">
            <h3>Category</h3>
            <ul>
              {['Oversized', 'Round Neck'].map((cat) => (
                <li key={cat}><label><input type="checkbox" defaultChecked />{cat}</label></li>
              ))}
            </ul>
          </div>
          <div className="filter-group">
            <h3>Size</h3>
            <div className="size-grid">
              {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                <button key={s} className="size-btn">{s}</button>
              ))}
            </div>
          </div>
        </aside>

        <div className="shop-grid grid grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
