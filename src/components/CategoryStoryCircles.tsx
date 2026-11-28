import React from 'react';
import { ProductCategory } from '../types';

interface StoryCircleItem {
  id: string;
  name: string;
  categorySlug: ProductCategory;
  badge?: string;
  image: string;
  isHot?: boolean;
}

interface CategoryStoryCirclesProps {
  onSelectCategory: (category: ProductCategory) => void;
  currentCategory?: ProductCategory;
}

export const CategoryStoryCircles: React.FC<CategoryStoryCirclesProps> = ({
  onSelectCategory,
  currentCategory
}) => {
  const circles: StoryCircleItem[] = [
    {
      id: 'new',
      name: 'New In',
      categorySlug: 'all',
      badge: 'NEW',
      image: '/uploads/tsv_Black_T-Shirt_with_Veni_Vidi_Vici_Print_1792918624327_cabc38ab.png',
      isHot: true
    },
    {
      id: 'oversized',
      name: 'Oversized',
      categorySlug: 'oversized-tees',
      badge: '280 GSM',
      image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&auto=format&fit=crop',
      isHot: true
    },
    {
      id: 'hoodies',
      name: 'Hoodies',
      categorySlug: 'hoodies',
      badge: '420 GSM',
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop',
      isHot: true
    },
    {
      id: 'graphic',
      name: 'Graphic Tees',
      categorySlug: 'graphic-tees',
      badge: 'DROP',
      image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=600&auto=format&fit=crop'
    },
    {
      id: 'sweatshirts',
      name: 'Sweatshirts',
      categorySlug: 'sweatshirts',
      badge: '380 GSM',
      image: '/uploads/tsv_car_1795362404999_ca332a21.jpg'
    },
    {
      id: 'essentials',
      name: 'Essentials',
      categorySlug: 'essentials',
      badge: 'RAW',
      image: '/hero-bg.jpg'
    },
    {
      id: 'sale',
      name: 'Vault Offers',
      categorySlug: 'all',
      badge: 'UP TO 30%',
      image: '/uploads/tsv_Black_T-Shirt_with_Veni_Vidi_Vici_Print_1792918624327_cabc38ab.png',
      isHot: true
    }
  ];

  return (
    <section className="py-5 sm:py-7 2xl:py-9 border-b border-white/[0.06] bg-[#08080B]">
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C4151C] animate-pulse" />
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em] text-zinc-300 font-bold">
              Shop By Category
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="text-[11px] font-mono text-[#E11D26] hover:text-white uppercase tracking-wider font-bold transition-colors"
          >
            View All &rarr;
          </button>
        </div>

        {/* Scrollable Story Circles Row */}
        <div className="flex items-start justify-start md:justify-between gap-3.5 sm:gap-5 lg:gap-6 overflow-x-auto pb-2 pt-1 no-scrollbar select-none">
          {circles.map((item) => {
            const isActive = currentCategory === item.categorySlug;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.categorySlug)}
                className="group flex flex-col items-center flex-shrink-0 w-[72px] sm:w-[86px] lg:w-[96px] 2xl:w-[106px] focus:outline-none"
              >
                <div
                  className={`relative p-[2px] rounded-full transition-all duration-300 ${
                    isActive
                      ? 'bg-[#E11D26] scale-105 shadow-[0_0_20px_rgba(196,21,28,0.5)]'
                      : 'bg-gradient-to-tr from-[#C4151C] via-zinc-600 to-white/40 group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(196,21,28,0.45)]'
                  }`}
                >
                  <div className="w-[62px] h-[62px] sm:w-[74px] sm:h-[74px] lg:w-[82px] lg:h-[82px] 2xl:w-[92px] 2xl:h-[92px] rounded-full bg-[#0E0E12] p-[2px] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/hero-bg.jpg'; }}
                      className="w-full h-full rounded-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>

                  {item.badge && (
                    <span
                      className={`absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded text-[8px] font-mono font-bold tracking-wider uppercase shadow-md transition-transform duration-300 group-hover:-translate-y-0.5 ${
                        item.isHot
                          ? 'bg-[#C4151C] text-white'
                          : 'bg-[#141418] text-zinc-200 border border-white/15'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>

                <span
                  className={`mt-2.5 text-[10px] sm:text-[11px] font-mono tracking-wide text-center leading-tight transition-colors ${
                    isActive ? 'text-[#E11D26] font-bold' : 'text-zinc-300 group-hover:text-white'
                  }`}
                >
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
