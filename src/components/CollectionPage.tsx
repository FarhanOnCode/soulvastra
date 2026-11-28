import React, { useState, useMemo } from 'react';
import { 
  SlidersHorizontal, 
  X, 
  Layers,
  Home,
  ChevronRight
} from 'lucide-react';
import { Product, CategoryItem, ProductCategory } from '../types';
import { ProductCard } from './ProductCard';

interface CollectionPageProps {
  currentCategory: ProductCategory;
  categories: CategoryItem[];
  products: Product[];
  onSelectCategory: (cat: ProductCategory) => void;
  onNavigateHome?: () => void;
  onOpenProductDetail: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  wishlistIds?: string[];
  onToggleWishlist?: (productId: string) => void;
}

const VIRTUAL_COLLECTION_META: Record<string, { title: string; badge: string; desc: string }> = {
  'all': {
    title: 'All Streetwear Articles',
    badge: 'ARCHIVAL VAULT DROP 2026',
    desc: 'Every silhouette across our 280–420 GSM pure combed cotton and loopback French terry collection.'
  },
  'new-arrivals': {
    title: 'New Arrivals — 2026 Drop',
    badge: 'FRESH RELEASE 2026',
    desc: 'Latest oversized silhouettes, Japanese capsule prints, and heavy mineral-washed fleece fresh off the Mumbai mill.'
  },
  'best-sellers': {
    title: 'Best Sellers & Signatures',
    badge: 'MOST WANTED ARCHIVE',
    desc: 'Top-rated community staples engineered for structured boxy framing and lasting daily wear.'
  },
  'mens': {
    title: "Men's Heavyweight Archive",
    badge: 'MEN APPAREL • 280–420 GSM',
    desc: 'Dropped-shoulder boxy tees, graphic street drops, and 420 GSM loopback hoodies drafted with architectural volume.'
  },
  'womens': {
    title: "Women's Boxy & Oversized Archive",
    badge: 'WOMEN APPAREL • BOYFRIEND FIT',
    desc: 'Relaxed boyfriend-fit heavyweight tees, cropped silhouettes, and plush oversized hoodies tailored for effortless drape.'
  }
};

export const CollectionPage: React.FC<CollectionPageProps> = ({
  currentCategory,
  categories,
  products,
  onSelectCategory,
  onNavigateHome,
  onOpenProductDetail,
  onQuickView,
  onAddToCart,
  wishlistIds = [],
  onToggleWishlist
}) => {
  // Sorting & Filter states
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedGsm, setSelectedGsm] = useState<number[]>([]);
  const [priceRange, setPriceRange] = useState<'all' | 'under-2000' | '2000-3000' | 'above-3000'>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Active category object & virtual editorial metadata
  const activeCategoryObj = categories.find(c => c.slug === currentCategory);
  const virtualMeta = VIRTUAL_COLLECTION_META[currentCategory];
  const categoryTitle = virtualMeta?.title
    || activeCategoryObj?.name
    || currentCategory.replace(/-/g, ' ').toUpperCase();
  const categoryBadge = virtualMeta?.badge || 'ARCHIVAL VAULT DROP 2026';
  const categoryDesc = virtualMeta?.desc
    || activeCategoryObj?.description
    || 'Crafted from 280–420 GSM custom loopback French terry. Designed with dropped shoulders and built to endure through relentless wear.';

  // Filter & Sort calculation
  const filteredProducts = useMemo(() => {
    let result = products.filter(p => p.isPublished !== false);

    // Virtual or Category filter
    if (currentCategory === 'new-arrivals') {
      const flagged = result.filter(p => p.isNew);
      if (flagged.length > 0) result = flagged;
    } else if (currentCategory === 'best-sellers') {
      const featured = result.filter(p => p.isFeatured || (p.rating || 0) >= 4.5);
      if (featured.length > 0) result = featured;
    } else if (currentCategory === 'mens') {
      result = result.filter(p => !p.tags?.includes('women-only'));
    } else if (currentCategory === 'womens') {
      const womens = result.filter(p => p.tags?.some(t => /women|unisex|boyfriend|oversized|essential/i.test(t)) || p.category === 'oversized-tees' || p.category === 'hoodies' || p.category === 'essentials');
      if (womens.length > 0) result = womens;
    } else if (currentCategory !== 'all') {
      result = result.filter(p => p.category === currentCategory);
    }

    // Size filter
    if (selectedSizes.length > 0) {
      result = result.filter(p => p.sizes?.some(s => selectedSizes.includes(s)));
    }

    // GSM filter
    if (selectedGsm.length > 0) {
      result = result.filter(p => selectedGsm.includes(p.weightGsm || 280));
    }

    // Price range
    if (priceRange === 'under-2000') {
      result = result.filter(p => p.price < 2000);
    } else if (priceRange === '2000-3000') {
      result = result.filter(p => p.price >= 2000 && p.price <= 3000);
    } else if (priceRange === 'above-3000') {
      result = result.filter(p => p.price > 3000);
    }

    // In stock
    if (inStockOnly) {
      result = result.filter(p => p.stock > 0);
    }

    // Sorting
    return [...result].sort((a, b) => {
      if (sortBy === 'newest' || (sortBy === 'featured' && currentCategory === 'new-arrivals')) {
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      }
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      // Default: featured
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });
  }, [products, currentCategory, selectedSizes, selectedGsm, priceRange, inStockOnly, sortBy]);

  const activeFiltersCount = 
    selectedSizes.length + 
    selectedGsm.length + 
    (priceRange !== 'all' ? 1 : 0) + 
    (inStockOnly ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedSizes([]);
    setSelectedGsm([]);
    setPriceRange('all');
    setInStockOnly(false);
  };

  const toggleSize = (sz: string) => {
    setSelectedSizes(prev => 
      prev.includes(sz) ? prev.filter(s => s !== sz) : [...prev, sz]
    );
  };

  const toggleGsm = (gsm: number) => {
    setSelectedGsm(prev => 
      prev.includes(gsm) ? prev.filter(g => g !== gsm) : [...prev, gsm]
    );
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-6 pb-24 animate-fadeIn">
      
      {/* ========================================================
          BREADCRUMB & COLLECTION HERO BANNER
      ======================================================== */}
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10 mb-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-zinc-400 mb-5">
          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigateHome ? onNavigateHome() : onSelectCategory('all');
              }
            }}
            className="inline-flex items-center gap-1 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-[#C4151C]" />
            <span>Home</span>
          </a>
          <ChevronRight className="w-3 h-3 text-zinc-600" />
          <a
            href="/collections/all"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onSelectCategory('all');
              }
            }}
            className="hover:text-white transition-colors"
          >
            Collections
          </a>
          <ChevronRight className="w-3 h-3 text-zinc-600" />
          <span className="text-zinc-200 font-semibold">{categoryTitle}</span>
        </nav>

        <div className="studio-card relative p-6 sm:p-10 lg:p-12 rounded-2xl overflow-hidden">
          
          <div className="absolute top-0 right-0 w-96 h-96 bg-radial-gradient from-[#C4151C]/10 to-transparent pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-black/60 border border-[#303030] rounded-full text-[10px] font-mono tracking-widest text-[#C4151C] uppercase font-bold mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C4151C] animate-pulse" />
              {categoryBadge}
            </div>

            <h1 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-white capitalize leading-tight">
              {categoryTitle}
            </h1>

            <p className="text-xs sm:text-sm font-mono text-gray-400 mt-2 leading-relaxed">
              {categoryDesc}
            </p>

            <div className="flex items-center gap-4 mt-4 text-xs font-mono text-gray-500">
              <span>{filteredProducts.length} Articles available</span>
              <span>•</span>
              <span className="text-emerald-400">Complimentary Express Air &gt; ₹1,999</span>
            </div>
          </div>
        </div>

        {/* Quick Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto py-4 scrollbar-none border-b border-[#1A1A1A]">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase font-bold whitespace-nowrap transition-all ${
              currentCategory === 'all'
                ? 'bg-[#C4151C] text-white'
                : 'bg-[#111111] text-gray-400 hover:text-white border border-[#262626]'
            }`}
          >
            All Articles ({products.length})
          </button>

          {[
            { slug: 'new-arrivals', label: 'New Arrivals' },
            { slug: 'best-sellers', label: 'Best Sellers' },
            { slug: 'mens', label: 'Men' },
            { slug: 'womens', label: 'Women' },
          ].map(v => (
            <button
              key={v.slug}
              type="button"
              onClick={() => onSelectCategory(v.slug)}
              className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase font-bold whitespace-nowrap transition-all ${
                currentCategory === v.slug
                  ? 'bg-[#C4151C] text-white'
                  : 'bg-[#111111] text-gray-400 hover:text-white border border-[#262626]'
              }`}
            >
              {v.label}
            </button>
          ))}

          {categories.filter(c => c.slug !== 'all').map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase font-bold whitespace-nowrap transition-all ${
                currentCategory === cat.slug
                  ? 'bg-[#C4151C] text-white'
                  : 'bg-[#111111] text-gray-400 hover:text-white border border-[#262626]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================
          STICKY FILTER & SORT BAR
      ======================================================== */}
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 bg-[#0C0C0C] border border-[#222222] rounded-xl text-xs font-mono">
          
          {/* Left: Filter Toggle & Active Count */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#181818] hover:bg-[#222222] border border-[#333333] rounded text-white font-bold transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C4151C]" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#C4151C] text-[10px] flex items-center justify-center font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-gray-400 hover:text-rose-400 transition-colors flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>

          {/* Right: Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-gray-500 uppercase hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#181818] border border-[#333333] text-white px-3 py-1.5 rounded outline-none cursor-pointer focus:border-[#C4151C]"
            >
              <option value="featured">Featured Archive</option>
              <option value="newest">Newest Drops First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Expandable Filter Drawer / Panel */}
        {mobileFilterOpen && (
          <div className="mt-3 p-5 bg-[#0A0A0A] border border-[#222222] rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-6 text-xs font-mono animate-fadeIn">
            
            {/* Filter by Size */}
            <div className="space-y-2">
              <div className="uppercase tracking-wider text-gray-400 font-bold">Size:</div>
              <div className="flex flex-wrap gap-1.5">
                {['S', 'M', 'L', 'XL', 'XXL'].map(sz => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSize(sz)}
                    className={`w-9 h-8 rounded border font-bold transition-all ${
                      selectedSizes.includes(sz)
                        ? 'bg-[#C4151C] text-white border-[#C4151C]'
                        : 'bg-[#141414] text-gray-400 border-[#2A2A2A] hover:border-gray-500'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter by Fabric GSM */}
            <div className="space-y-2">
              <div className="uppercase tracking-wider text-gray-400 font-bold">Fabric Weight:</div>
              <div className="flex flex-wrap gap-2">
                {[280, 350, 420].map(gsm => (
                  <button
                    key={gsm}
                    type="button"
                    onClick={() => toggleGsm(gsm)}
                    className={`px-3 py-1.5 rounded border font-bold transition-all ${
                      selectedGsm.includes(gsm)
                        ? 'bg-[#C4151C] text-white border-[#C4151C]'
                        : 'bg-[#141414] text-gray-400 border-[#2A2A2A] hover:border-gray-500'
                    }`}
                  >
                    {gsm} GSM
                  </button>
                ))}
              </div>
            </div>

            {/* Filter by Price Range */}
            <div className="space-y-2">
              <div className="uppercase tracking-wider text-gray-400 font-bold">Price Tier:</div>
              <div className="flex flex-col gap-1.5 text-gray-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === 'all'}
                    onChange={() => setPriceRange('all')}
                    className="accent-[#C4151C]"
                  />
                  <span>All Prices</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === 'under-2000'}
                    onChange={() => setPriceRange('under-2000')}
                    className="accent-[#C4151C]"
                  />
                  <span>Under ₹2,000</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === '2000-3000'}
                    onChange={() => setPriceRange('2000-3000')}
                    className="accent-[#C4151C]"
                  />
                  <span>₹2,000 – ₹3,000</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === 'above-3000'}
                    onChange={() => setPriceRange('above-3000')}
                    className="accent-[#C4151C]"
                  />
                  <span>Above ₹3,000</span>
                </label>
              </div>
            </div>

            {/* Availability */}
            <div className="space-y-2">
              <div className="uppercase tracking-wider text-gray-400 font-bold">Availability:</div>
              <label className="flex items-center gap-2 text-gray-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#C4151C]"
                />
                <span>In-Stock Only</span>
              </label>
            </div>

          </div>
        )}
      </div>

      {/* ========================================================
          RESPONSIVE PRODUCT GRID (XS 2-COL, SM/MD 3-COL, LG/XL/2XL 4-COL)
      ======================================================== */}
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        {filteredProducts.length === 0 ? (
          <div className="p-16 text-center bg-[#090909] border border-[#1E1E1E] rounded-xl my-8 space-y-4">
            <Layers className="w-10 h-10 text-gray-600 mx-auto" />
            <h3 className="font-editorial text-lg text-white font-bold">No articles match your filter criteria</h3>
            <p className="text-xs font-mono text-gray-400 max-w-sm mx-auto">
              Try adjusting your size, price tier, or GSM filters to explore the rest of the archive.
            </p>
            <button
              onClick={clearAllFilters}
              className="px-5 py-2.5 bg-[#C4151C] text-white font-mono text-xs font-bold uppercase tracking-wider rounded"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 2xl:gap-7">
            {filteredProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onOpenDetail={onOpenProductDetail}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                isInWishlist={wishlistIds.includes(prod.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
