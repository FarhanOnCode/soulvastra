'use client';
import { useMemo, useState } from 'react';
import { Filter, ChevronDown, X } from 'lucide-react';
import ProductCard from '@/components/shop/ProductCard';
import type { Product } from '@/lib/catalog';

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const PRICE_BANDS = [
  { id: 'under-1500', label: 'Under ₹1,500', test: (price: number) => price < 1500 },
  { id: '1500-2000', label: '₹1,500 – ₹2,000', test: (price: number) => price >= 1500 && price <= 2000 },
  { id: 'over-2000', label: 'Over ₹2,000', test: (price: number) => price > 2000 },
];

type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name';

function inStock(product: Product) {
  if (!product.stock) return true;
  return Object.values(product.stock).some((qty) => qty > 0);
}

function FilterPanel({
  categories,
  selectedCategories,
  selectedSizes,
  selectedPrices,
  availability,
  setSelectedCategories,
  setSelectedSizes,
  setSelectedPrices,
  setAvailability,
}: {
  categories: string[];
  selectedCategories: string[];
  selectedSizes: string[];
  selectedPrices: string[];
  availability: 'all' | 'in' | 'out';
  setSelectedCategories: (value: string[]) => void;
  setSelectedSizes: (value: string[]) => void;
  setSelectedPrices: (value: string[]) => void;
  setAvailability: (value: 'all' | 'in' | 'out') => void;
}) {
  const toggle = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  return (
    <>
      <div className="filter-group">
        <h3>Category</h3>
        <ul>
          {categories.map((category) => (
            <li key={category}>
              <label>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => toggle(selectedCategories, category, setSelectedCategories)}
                />
                {category}
              </label>
            </li>
          ))}
        </ul>
      </div>
      <div className="filter-group">
        <h3>Size</h3>
        <div className="size-grid">
          {ALL_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              className={`size-btn ${selectedSizes.includes(size) ? 'active' : ''}`}
              onClick={() => toggle(selectedSizes, size, setSelectedSizes)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h3>Price</h3>
        <ul>
          {PRICE_BANDS.map((band) => (
            <li key={band.id}>
              <label>
                <input
                  type="checkbox"
                  checked={selectedPrices.includes(band.id)}
                  onChange={() => toggle(selectedPrices, band.id, setSelectedPrices)}
                />
                {band.label}
              </label>
            </li>
          ))}
        </ul>
      </div>
      <div className="filter-group">
        <h3>Availability</h3>
        <ul>
          {[
            { id: 'all', label: 'All' },
            { id: 'in', label: 'In stock' },
            { id: 'out', label: 'Sold out' },
          ].map((option) => (
            <li key={option.id}>
              <label>
                <input
                  type="radio"
                  name="availability"
                  checked={availability === option.id}
                  onChange={() => setAvailability(option.id as 'all' | 'in' | 'out')}
                />
                {option.label}
              </label>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default function ShopBrowser({ products }: { products: Product[] }) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [availability, setAvailability] = useState<'all' | 'in' | 'out'>('all');
  const [sort, setSort] = useState<SortKey>('featured');
  const [mobileOpen, setMobileOpen] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(products.map((product) => product.category))).sort(),
    [products]
  );

  const filtered = useMemo(() => {
    let list = [...products];
    if (selectedCategories.length) {
      list = list.filter((product) => selectedCategories.includes(product.category));
    }
    if (selectedSizes.length) {
      list = list.filter((product) =>
        selectedSizes.some((size) => product.sizes.includes(size) && (product.stock?.[size] ?? 1) > 0)
      );
    }
    if (selectedPrices.length) {
      const tests = PRICE_BANDS.filter((band) => selectedPrices.includes(band.id));
      list = list.filter((product) => tests.some((band) => band.test(product.price)));
    }
    if (availability === 'in') list = list.filter(inStock);
    if (availability === 'out') list = list.filter((product) => !inStock(product));

    list.sort((a, b) => {
      if (sort === 'newest') return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) || (b.createdAt || '').localeCompare(a.createdAt || '');
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'name') return a.name.localeCompare(b.name);
      return Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)) || Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
    });
    return list;
  }, [products, selectedCategories, selectedSizes, selectedPrices, availability, sort]);

  const chips = [
    ...selectedCategories.map((value) => ({ key: `cat-${value}`, label: value, clear: () => setSelectedCategories(selectedCategories.filter((item) => item !== value)) })),
    ...selectedSizes.map((value) => ({ key: `size-${value}`, label: `Size ${value}`, clear: () => setSelectedSizes(selectedSizes.filter((item) => item !== value)) })),
    ...selectedPrices.map((id) => ({ key: id, label: PRICE_BANDS.find((band) => band.id === id)?.label || id, clear: () => setSelectedPrices(selectedPrices.filter((item) => item !== id)) })),
  ];

  const filterProps = {
    categories,
    selectedCategories,
    selectedSizes,
    selectedPrices,
    availability,
    setSelectedCategories,
    setSelectedSizes,
    setSelectedPrices,
    setAvailability,
  };

  return (
    <div className="shop-page container">
      <div className="shop-header">
        <div className="shop-header-left">
          <p className="shop-eyebrow">Collection</p>
          <h1>All Products</h1>
        </div>
        <span className="shop-count">{filtered.length} Styles</span>
      </div>

      <div className="shop-toolbar">
        <button className="filter-btn-mobile" type="button" onClick={() => setMobileOpen(true)}>
          <Filter size={15} strokeWidth={1.5} /> Filters
        </button>
        <label className="sort-dropdown">
          <span>Sort</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} aria-label="Sort products">
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name A–Z</option>
          </select>
          <ChevronDown size={14} strokeWidth={1.5} />
        </label>
      </div>

      {chips.length > 0 && (
        <div className="active-filters">
          {chips.map((chip) => (
            <button key={chip.key} type="button" className="filter-chip" onClick={chip.clear}>
              {chip.label} <X size={12} />
            </button>
          ))}
          <button
            type="button"
            className="filter-chip"
            onClick={() => {
              setSelectedCategories([]);
              setSelectedSizes([]);
              setSelectedPrices([]);
              setAvailability('all');
            }}
          >
            Clear all
          </button>
        </div>
      )}

      <div className="shop-layout">
        <aside className="shop-sidebar desktop-only">
          <FilterPanel {...filterProps} />
        </aside>

        <div className="shop-grid grid grid-cols-3">
          {filtered.length === 0 ? (
            <p style={{ color: 'var(--ash)', gridColumn: '1 / -1', padding: 64, textAlign: 'center' }}>
              No products match these filters.
            </p>
          ) : (
            filtered.map((product) => <ProductCard key={product.slug} product={product} />)
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="filter-overlay" onClick={() => setMobileOpen(false)}>
          <aside className="filter-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="filter-drawer-head">
              <h2>Filters</h2>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close filters">
                <X size={18} />
              </button>
            </div>
            <FilterPanel {...filterProps} />
            <button type="button" className="btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={() => setMobileOpen(false)}>
              Show {filtered.length} styles
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
