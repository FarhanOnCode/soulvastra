import React from 'react';
import { ArrowRight } from 'lucide-react';

interface GenderSplitGalleryProps {
  onShopMens: () => void;
  onShopWomens: () => void;
}

export const GenderSplitGallery: React.FC<GenderSplitGalleryProps> = ({
  onShopMens,
  onShopWomens
}) => {
  return (
    <section className="w-full bg-[#060608] border-b border-white/[0.06]">
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3 sm:px-6 lg:px-8 2xl:px-10 py-4 sm:py-6 2xl:py-8">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-5 2xl:gap-7">
          
          {/* SHOP MENS PANEL */}
          <div
            onClick={onShopMens}
            className="group relative aspect-[3/4] sm:aspect-[16/10] 2xl:aspect-[16/9] rounded-lg sm:rounded-xl overflow-hidden bg-[#0E0E12] border border-white/[0.08] hover:border-[#C4151C]/60 hover:shadow-[0_20px_44px_-14px_rgba(196,21,28,0.3)] cursor-pointer transition-all duration-500"
          >
            <img
              src="/uploads/tsv_gun_1795362400723_03b7e728.jpeg"
              alt="Shop Mens Heavyweight Streetwear"
              className="w-full h-full object-cover object-center filter brightness-[0.8] contrast-[1.08] group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/95 via-black/35 to-transparent" />
            <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-transparent via-white/[0.06] to-transparent" />

            <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 lg:bottom-8 lg:left-8 space-y-1.5 sm:space-y-2 z-10">
              <div className="inline-block px-2 py-0.5 rounded bg-black/75 border border-white/10 text-[8px] sm:text-[10px] font-mono uppercase tracking-widest text-[#E11D26] font-bold">
                280–420 GSM CUTS
              </div>
              <h2 className="font-editorial text-[15px] sm:text-2xl lg:text-3xl 2xl:text-4xl font-bold text-[#F5F3EE] uppercase tracking-wider leading-none">
                SHOP MENS
              </h2>
              <span className="btn-sheen inline-flex items-center gap-1.5 px-2.5 sm:px-5 py-1.5 sm:py-2 bg-black/75 backdrop-blur-md border border-white/35 group-hover:bg-[#F5F3EE] group-hover:text-[#060608] text-[#F5F3EE] text-[9px] sm:text-xs font-mono font-bold uppercase tracking-widest rounded transition-all">
                <span>Explore</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>

          {/* SHOP WOMENS PANEL */}
          <div
            onClick={onShopWomens}
            className="group relative aspect-[3/4] sm:aspect-[16/10] 2xl:aspect-[16/9] rounded-lg sm:rounded-xl overflow-hidden bg-[#0E0E12] border border-white/[0.08] hover:border-[#C4151C]/60 hover:shadow-[0_20px_44px_-14px_rgba(196,21,28,0.3)] cursor-pointer transition-all duration-500"
          >
            <img
              src="https://images.unsplash.com/photo-1503342394128-c104d54dba01?q=80&w=1000&auto=format&fit=crop"
              alt="Shop Womens Oversized Fits"
              className="w-full h-full object-cover object-top filter brightness-[0.8] contrast-[1.08] group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/95 via-black/35 to-transparent" />
            <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-transparent via-white/[0.06] to-transparent" />

            <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 lg:bottom-8 lg:left-8 space-y-1.5 sm:space-y-2 z-10">
              <div className="inline-block px-2 py-0.5 rounded bg-black/75 border border-white/10 text-[8px] sm:text-[10px] font-mono uppercase tracking-widest text-[#E11D26] font-bold">
                BOXY &amp; BOYFRIEND FITS
              </div>
              <h2 className="font-editorial text-[15px] sm:text-2xl lg:text-3xl 2xl:text-4xl font-bold text-[#F5F3EE] uppercase tracking-wider leading-none">
                SHOP WOMENS
              </h2>
              <span className="btn-sheen inline-flex items-center gap-1.5 px-2.5 sm:px-5 py-1.5 sm:py-2 bg-black/75 backdrop-blur-md border border-white/35 group-hover:bg-[#F5F3EE] group-hover:text-[#060608] text-[#F5F3EE] text-[9px] sm:text-xs font-mono font-bold uppercase tracking-widest rounded transition-all">
                <span>Explore</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
