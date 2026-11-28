import React from 'react';
import { ArrowRight, ChevronDown, ShieldCheck, Truck, RefreshCw, Sparkles } from 'lucide-react';
import { ProductCategory } from '../types';

interface HeroProps {
  onShopOversized: () => void;
  onShopRoundNeck: () => void;
  onScrollToRail: () => void;
  heroHeadline?: string;
  heroDescription?: string;
  heroBadgeText?: string;
  heroBadgeSub?: string;
}

export const Hero: React.FC<HeroProps> = ({
  onShopOversized,
  onShopRoundNeck,
  onScrollToRail,
  heroHeadline,
  heroDescription,
  heroBadgeText,
  heroBadgeSub
}) => {
  return (
    <section className="relative min-h-[92vh] sm:min-h-screen flex flex-col justify-between overflow-hidden pt-8">
      {/* Background Graphic Asset with Smooth Atmospheric Overlays */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="/hero-bg.jpg"
          alt="The Soul Vastra Cinematic Streetwear"
          className="w-full h-full object-cover object-center sm:object-right filter brightness-[0.82] contrast-105"
        />
        {/* Cinematic gradient fade: left shadow for typography clarity & bottom fade into catalog */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/85 sm:via-[#050505]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/60" />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 w-full my-auto">
        <div className="max-w-2xl">
          
          {/* Japanese Script Subtitle */}
          <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1.5 bg-[#121212]/80 backdrop-blur-md border border-[#2B2B2B] rounded-full shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#C4151C] animate-pulse" />
            <span className="font-jp text-xs sm:text-sm text-[#C4151C] tracking-[0.25em]">
              {heroBadgeText || 'あなたの遺産を着る'}
            </span>
            <span className="text-gray-600">•</span>
            <span className="text-[10px] font-mono text-gray-300 tracking-wider font-bold">
              {heroBadgeSub || 'ARCHIVE DROP 2026'}
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="font-editorial text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white uppercase leading-[1.04] drop-shadow-2xl">
            {heroHeadline ? (
              <span className="text-white">{heroHeadline}</span>
            ) : (
              <>
                Wear Your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-400">
                  Legacy.
                </span>
              </>
            )}
          </h1>

          {/* Subtext - Fully customizable from Admin Dashboard */}
          <p className="mt-5 text-sm sm:text-base md:text-lg text-[#B0B0B0] font-sans max-w-xl font-normal leading-relaxed whitespace-pre-line">
            {heroDescription || 'Ultra-heavyweight 280–420 GSM custom loopback streetwear inspired by ancient discipline, relentless strength, and raw individuality. Architectural silhouettes tailored to outlast trends.'}
          </p>

          {/* Action Buttons */}
          <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4">
            <button
              onClick={onShopOversized}
              className="group relative inline-flex items-center justify-center px-8 py-4 text-xs font-mono tracking-widest uppercase font-bold text-white bg-[#C4151C] hover:bg-[#D91B22] active:scale-95 transition-all shadow-[0_10px_30px_rgba(196,21,28,0.4)] rounded-lg border border-[#C4151C]/60"
            >
              <span>SHOP OVERSIZED (280 GSM)</span>
              <ArrowRight className="w-4 h-4 ml-2.5 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={onShopRoundNeck}
              className="group inline-flex items-center justify-center px-8 py-4 text-xs font-mono tracking-widest uppercase font-bold text-white bg-[#141414]/90 hover:bg-[#202020] border border-[#303030] hover:border-white/40 active:scale-95 transition-all rounded-lg backdrop-blur-md shadow-lg"
            >
              <span>VIEW FULL RAIL</span>
              <ArrowRight className="w-4 h-4 ml-2.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          {/* Quick Collection Badges */}
          <div className="mt-8 flex flex-wrap items-center gap-2 text-[11px] font-mono text-gray-400">
            <span className="text-gray-500 uppercase tracking-wider text-[10px]">QUICK EXPLORE:</span>
            <button
              onClick={onShopOversized}
              className="px-2.5 py-1 bg-[#121212]/80 hover:bg-[#1E1E1E] border border-[#2B2B2B] hover:border-white/30 rounded text-gray-300 transition-colors"
            >
              Oversized Tees
            </button>
            <button
              onClick={onShopRoundNeck}
              className="px-2.5 py-1 bg-[#121212]/80 hover:bg-[#1E1E1E] border border-[#2B2B2B] hover:border-white/30 rounded text-gray-300 transition-colors"
            >
              Heavy Hoodies
            </button>
            <button
              onClick={onShopRoundNeck}
              className="px-2.5 py-1 bg-[#121212]/80 hover:bg-[#1E1E1E] border border-[#2B2B2B] hover:border-white/30 rounded text-gray-300 transition-colors"
            >
              Acid Wash
            </button>
          </div>
        </div>
      </div>

      {/* VALUE PROPOSITION BAR AT BOTTOM OF HERO */}
      <div className="relative z-10 w-full border-t border-b border-[#1C1C1C] bg-[#0A0A0A]/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
            <div className="flex items-center gap-3">
              <span className="text-[#C4151C] font-bold text-sm">280–420</span>
              <div>
                <div className="font-bold text-white uppercase text-[11px]">HEAVYWEIGHT GSM</div>
                <div className="text-[10px] text-gray-500">Custom Combed Loopback</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-[#C4151C]" />
              <div>
                <div className="font-bold text-white uppercase text-[11px]">PRE-SHRUNK FABRIC</div>
                <div className="text-[10px] text-gray-500">Zero Wash Deformation</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-amber-500" />
              <div>
                <div className="font-bold text-white uppercase text-[11px]">FREE EXPRESS SHIPPING</div>
                <div className="text-[10px] text-gray-500">On Orders Over ₹1,999</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <RefreshCw className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="font-bold text-white uppercase text-[11px]">7-DAY EXCHANGE</div>
                <div className="text-[10px] text-gray-500">Hassle-Free Sizing Swaps</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
