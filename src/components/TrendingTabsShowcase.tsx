import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';

interface TrendingTabsShowcaseProps {
  products: Product[];
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  showTabs?: boolean;
  defaultFilter?: 'all' | 'new' | 'bestsellers' | 'oversized' | 'hoodies';
  onOpenProductDetail: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  wishlistIds?: string[];
  onToggleWishlist?: (productId: string) => void;
  onViewAll: () => void;
}

export const TrendingTabsShowcase: React.FC<TrendingTabsShowcaseProps> = ({
  products,
  title = 'New In',
  subtitle = 'Upgrade your closet with everything heavyweight and new',
  ctaLabel = 'Shop New Arrivals',
  showTabs = true,
  defaultFilter = 'new',
  onOpenProductDetail,
  onQuickView,
  onAddToCart,
  wishlistIds = [],
  onToggleWishlist,
  onViewAll
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'new' | 'bestsellers' | 'oversized' | 'hoodies'>(defaultFilter);

  const filtered = products
    .filter((p) => p.isPublished !== false)
    .filter((p) => {
      if (activeTab === 'all') return true;
      if (activeTab === 'new') return p.isNew || p.isFeatured;
      if (activeTab === 'bestsellers') return (p.rating || 5) >= 4.8 || p.isFeatured;
      if (activeTab === 'oversized') return p.category === 'oversized-tees' || p.category === 'graphic-tees';
      if (activeTab === 'hoodies') return p.category === 'hoodies' || p.category === 'sweatshirts';
      return true;
    })
    .slice(0, 8);

  return (
    <section className="py-10 sm:py-16 2xl:py-20 bg-[#060608] border-b border-white/[0.06]">
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        
        {/* Bonkers Corner Split Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="font-editorial text-xl sm:text-3xl 2xl:text-4xl font-bold tracking-wide text-[#F5F3EE] uppercase">
              {title}
            </h2>
            <p className="text-xs sm:text-sm 2xl:text-base font-sans text-zinc-400 mt-1">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-3">
            {showTabs && (
              <div className="flex items-center gap-1 p-1 bg-[#0E0E12] border border-white/10 rounded-full overflow-x-auto no-scrollbar max-w-full">
                {[
                  { key: 'new', label: 'New In' },
                  { key: 'bestsellers', label: 'Best Sellers' },
                  { key: 'oversized', label: 'Oversized' },
                  { key: 'hoodies', label: 'Hoodies' }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key as any)}
                    className={`px-3 sm:px-3.5 py-1.5 text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider rounded-full transition-all whitespace-nowrap ${
                      activeTab === tab.key
                        ? 'bg-[#C4151C] text-white shadow-[0_4px_14px_rgba(196,21,28,0.45)]'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={onViewAll}
              className="group inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#F5F3EE] hover:text-[#E11D26] underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Clean Responsive Product Grid across XS (2-col), SM/MD Tablet (3-col), LG/XL/2XL Desktop (4-col) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 2xl:gap-7">
          {filtered.map((prod) => (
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

      </div>
    </section>
  );
};
