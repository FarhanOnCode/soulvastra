import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, Sparkles } from 'lucide-react';
import { Product } from '../../types';
import { PageShell } from './PageShell';
import { ProductCard } from '../ProductCard';

interface SearchPageProps {
  initialQuery: string;
  products: Product[];
  wishlistIds: string[];
  onNavigate: (path: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  initialQuery,
  products,
  wishlistIds,
  onNavigate,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [gsmFilter, setGsmFilter] = useState<number | 'all'>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc'>('relevance');

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const popularTags = ['Oversized', '420 GSM', 'Hoodie', 'Ronin', 'Veni Vidi', 'Tokyo Drift', 'Acid Wash'];

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    let list = products.filter((p) => p.isPublished !== false);

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          String(p.weightGsm).includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (gsmFilter !== 'all') {
      list = list.filter((p) => (p.weightGsm || 280) === gsmFilter);
    }

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, query, gsmFilter, sortBy]);

  const applyTag = (tag: string) => {
    setQuery(tag);
    window.history.replaceState({}, '', `/search?q=${encodeURIComponent(tag)}`);
  };

  return (
    <PageShell
      badge="CATALOG SEARCH"
      title={query.trim() ? `Results for "${query}"` : 'Search The Atelier'}
      subtitle="Search by silhouette, Japanese graphic capsule, fabric weight (280–420 GSM), or article name."
      breadcrumbs={[{ label: 'Search' }]}
      onNavigate={onNavigate}
    >
      {/* Search Bar & Controls */}
      <div className="studio-card p-5 sm:p-6 rounded-2xl space-y-4 mb-8">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#E11D26] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                const nextUrl = next.trim() ? `/search?q=${encodeURIComponent(next.trim())}` : '/search';
                window.history.replaceState({}, '', nextUrl);
              }}
              placeholder="Search oversized tees, 420 GSM hoodies, Ronin..."
              className="w-full bg-[#121216] border border-white/15 focus:border-[#C4151C] rounded-xl pl-11 pr-10 py-3 text-sm font-mono text-white placeholder-zinc-500 outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => applyTag('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#121216] border border-white/15 text-xs font-mono text-white px-4 py-3 rounded-xl outline-none focus:border-[#C4151C]"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">POPULAR:</span>
            {popularTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => applyTag(tag)}
                className="px-2.5 py-1 rounded bg-[#14141A] hover:bg-[#C4151C] text-[11px] font-mono text-zinc-300 hover:text-white border border-white/10 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-mono">
            {(['all', 280, 350, 420] as const).map((g) => (
              <button
                key={String(g)}
                type="button"
                onClick={() => setGsmFilter(g)}
                className={`px-2.5 py-1 rounded border font-bold transition-colors ${
                  gsmFilter === g
                    ? 'bg-[#C4151C] text-white border-[#C4151C]'
                    : 'bg-[#121216] text-zinc-400 border-white/10 hover:text-white'
                }`}
              >
                {g === 'all' ? 'All GSM' : `${g} GSM`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count + Grid */}
      <div className="flex items-center justify-between mb-5 text-xs font-mono text-zinc-400">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#E11D26]" />
          <span>{results.length} matching garments</span>
        </span>
      </div>

      {results.length === 0 ? (
        <div className="studio-card p-14 text-center rounded-2xl space-y-3">
          <h2 className="font-editorial text-xl font-bold text-white uppercase">No Matching Garments</h2>
          <p className="text-xs font-mono text-zinc-400 max-w-md mx-auto">
            No active drops match &ldquo;{query}&rdquo;. Clear filters or explore the full 2026 collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGsmFilter('all');
              window.history.replaceState({}, '', '/search');
            }}
            className="px-6 py-2.5 bg-[#C4151C] text-white text-xs font-mono font-bold uppercase tracking-wider rounded-lg"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 2xl:gap-7">
          {results.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onOpenDetail={(p) => onNavigate(`/products/${p.slug || p.id}`)}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
              isInWishlist={wishlistIds.includes(prod.id)}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </PageShell>
  );
};
