import React from 'react';
import { ArrowRight } from 'lucide-react';

interface PromoFeatureBannersProps {
  onShopOversized: () => void;
  onShopHoodies: () => void;
}

export const PromoFeatureBanners: React.FC<PromoFeatureBannersProps> = ({
  onShopOversized,
  onShopHoodies
}) => {
  return (
    <section className="py-10 sm:py-14 2xl:py-18 bg-[#060608] border-b border-white/[0.06]">
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 2xl:gap-8">
          
          {/* BANNER 1: 280 GSM OVERSIZED TEES */}
          <div
            onClick={onShopOversized}
            className="studio-card group relative h-[320px] sm:h-[400px] 2xl:h-[460px] rounded-xl overflow-hidden cursor-pointer flex flex-col justify-end p-6 sm:p-8 lg:p-10"
          >
            <img
              src="/uploads/tsv_car_1795362404999_ca332a21.jpg"
              alt="280 GSM Oversized T-Shirts"
              className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.72] contrast-[1.1] saturate-[0.9] transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-black/45 to-transparent" />
            <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-transparent via-white/[0.05] to-transparent" />

            <div className="relative z-10 space-y-2.5">
              <span className="inline-block px-2.5 py-1 bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-mono text-[#E11D26] uppercase font-bold rounded">
                280 GSM COMBED COTTON
              </span>
              <h3 className="font-editorial text-xl sm:text-3xl 2xl:text-4xl font-bold text-[#F5F3EE] uppercase leading-tight">
                Signature Oversized Boxy Cuts
              </h3>
              <p className="text-xs sm:text-sm font-sans text-zinc-300 max-w-sm">
                Dropped shoulders, thick collar ribbing, and zero-shrinkage heavyweight fabric.
              </p>
              <div className="pt-2">
                <span className="btn-sheen inline-flex items-center gap-2 px-5 py-2.5 bg-[#F5F3EE] text-[#060608] group-hover:bg-[#C4151C] group-hover:text-white text-[11px] font-mono font-bold uppercase tracking-wider rounded transition-colors">
                  <span>Shop Oversized Tees</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </div>

          {/* BANNER 2: 420 GSM FRENCH TERRY HOODIES */}
          <div
            onClick={onShopHoodies}
            className="studio-card group relative h-[320px] sm:h-[400px] 2xl:h-[460px] rounded-xl overflow-hidden cursor-pointer flex flex-col justify-end p-6 sm:p-8 lg:p-10"
          >
            <img
              src="/uploads/tsv_gun_1795362400723_03b7e728.jpeg"
              alt="420 GSM Heavyweight Hoodies"
              className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.72] contrast-[1.1] saturate-[0.9] transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-black/45 to-transparent" />
            <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-transparent via-white/[0.05] to-transparent" />

            <div className="relative z-10 space-y-2.5">
              <span className="inline-block px-2.5 py-1 bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-mono text-emerald-400 uppercase font-bold rounded">
                420 GSM FRENCH TERRY
              </span>
              <h3 className="font-editorial text-xl sm:text-3xl 2xl:text-4xl font-bold text-[#F5F3EE] uppercase leading-tight">
                Double-Ply Winter Hoodies
              </h3>
              <p className="text-xs sm:text-sm font-sans text-zinc-300 max-w-sm">
                Structured stand-up crossover hoods, concealed phone pockets, and acid wash texture.
              </p>
              <div className="pt-2">
                <span className="btn-sheen inline-flex items-center gap-2 px-5 py-2.5 bg-[#F5F3EE] text-[#060608] group-hover:bg-[#C4151C] group-hover:text-white text-[11px] font-mono font-bold uppercase tracking-wider rounded transition-colors">
                  <span>Shop 420 GSM Hoodies</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
