import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface SlideData {
  id: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  primaryCtaText: string;
  primaryAction: 'oversized' | 'hoodies' | 'all';
  secondaryCtaText: string;
  secondaryAction: 'rail' | 'oversized' | 'hoodies' | 'all';
  bgImage: string;
}

interface HomeHeroCarouselProps {
  onShopOversized: () => void;
  onShopHoodies: () => void;
  onShopAll: () => void;
  onScrollToRail: () => void;
  heroHeadline?: string;
  heroDescription?: string;
}

export const HomeHeroCarousel: React.FC<HomeHeroCarouselProps> = ({
  onShopOversized,
  onShopHoodies,
  onShopAll,
  onScrollToRail,
  heroHeadline,
  heroDescription
}) => {
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const slides: SlideData[] = [
    {
      id: 'slide-1',
      eyebrow: 'NEW DROP 2026 • HEAVYWEIGHT SERIES',
      titleLine1: heroHeadline ? heroHeadline.split(' ')[0] || 'WEAR YOUR' : 'WEAR YOUR',
      titleLine2: heroHeadline ? heroHeadline.split(' ').slice(1).join(' ') || 'LEGACY.' : 'LEGACY.',
      subtitle: heroDescription || 'Architectural 280–420 GSM boxy streetwear engineered in Mumbai.',
      primaryCtaText: 'SHOP NEW ARRIVALS',
      primaryAction: 'all',
      secondaryCtaText: 'OVERSIZED 280 GSM',
      secondaryAction: 'oversized',
      bgImage: '/hero-bg.jpg'
    },
    {
      id: 'slide-2',
      eyebrow: 'WINTER ATELIER • 420 GSM FRENCH TERRY',
      titleLine1: 'HEAVYWEIGHT',
      titleLine2: 'HOODIES & SWEATS.',
      subtitle: 'Double-ply structured crossover hoods with dropped shoulders and zero shrinkage.',
      primaryCtaText: 'SHOP HOODIES',
      primaryAction: 'hoodies',
      secondaryCtaText: 'EXPLORE 3D RAIL',
      secondaryAction: 'rail',
      bgImage: '/uploads/tsv_gun_1795362400723_03b7e728.jpeg'
    },
    {
      id: 'slide-3',
      eyebrow: 'TOKYO ARCHIVE • LIMITED BATCH',
      titleLine1: 'GRAPHIC',
      titleLine2: 'STREET ESSENTIALS.',
      subtitle: 'High-density screenprints, acid washes, and artisanal mineral patina.',
      primaryCtaText: 'SHOP GRAPHIC TEES',
      primaryAction: 'all',
      secondaryCtaText: 'SHOP OVERSIZED',
      secondaryAction: 'oversized',
      bgImage: '/uploads/tsv_car_1795362404999_ca332a21.jpg'
    }
  ];

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, 5200);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const handleAction = (action: 'oversized' | 'hoodies' | 'all' | 'rail') => {
    if (action === 'oversized') onShopOversized();
    else if (action === 'hoodies') onShopHoodies();
    else if (action === 'all') onShopAll();
    else if (action === 'rail') onScrollToRail();
  };

  const curr = slides[activeSlide];

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full h-[430px] sm:h-[520px] md:h-[560px] lg:h-[68vh] 2xl:h-[74vh] min-h-[410px] max-h-[760px] overflow-hidden bg-[#060608] border-b border-white/[0.08]"
    >
      {/* Background Campaign Photography with Cinema Ken Burns Zoom */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          key={curr.id}
          src={curr.bgImage}
          alt={`${curr.titleLine1} ${curr.titleLine2}`}
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/hero-bg.jpg'; }}
          className="w-full h-full object-cover object-center filter brightness-[0.75] contrast-[1.12] saturate-[0.95] animate-ken-burns"
        />
        {/* Luxury Color-Grading Atmospheric Scrims */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060608] via-[#060608]/72 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-black/25 to-[#060608]/45" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(196,21,28,0.16),transparent_65%)]" />
      </div>

      {/* Editorial Foreground Overlay */}
      <div className="relative z-10 h-full max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-10 flex flex-col justify-end pb-14 sm:pb-16 lg:pb-20">
        <div key={curr.id} className="max-w-2xl 2xl:max-w-3xl space-y-3 sm:space-y-4 animate-fadeIn">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0C0C0F]/80 backdrop-blur-xl border border-white/15 rounded-full text-[10px] sm:text-[11px] font-mono tracking-widest text-[#F5F3EE] uppercase font-bold shadow-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C4151C] animate-pulse" />
            <span>{curr.eyebrow}</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-5xl lg:text-6xl 2xl:text-7xl font-extrabold tracking-tight text-[#F5F3EE] uppercase leading-[1.04]">
            {curr.titleLine1} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5F3EE] via-zinc-200 to-[#E11D26]">
              {curr.titleLine2}
            </span>
          </h1>

          <p className="text-xs sm:text-sm lg:text-base 2xl:text-lg text-zinc-300 font-sans max-w-lg 2xl:max-w-xl leading-relaxed">
            {curr.subtitle}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleAction(curr.primaryAction)}
              className="btn-sheen px-5 sm:px-6 py-3 bg-gradient-to-r from-[#C4151C] to-[#9E0F14] hover:from-[#E11D26] hover:to-[#C4151C] text-white text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest rounded-md shadow-[0_12px_28px_-8px_rgba(196,21,28,0.65)] transition-all active:scale-95 flex items-center gap-2"
            >
              <span>{curr.primaryCtaText}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handleAction(curr.secondaryAction)}
              className="px-5 sm:px-6 py-3 bg-[#0E0E12]/80 hover:bg-[#F5F3EE] hover:text-[#060608] backdrop-blur-xl border border-white/25 text-[#F5F3EE] text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest rounded-md transition-all active:scale-95"
            >
              {curr.secondaryCtaText}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Slide Progress Indicators & Side Arrows */}
      <div className="absolute bottom-4 inset-x-0 z-20 max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSlide(idx)}
              className={`h-1.5 rounded-full overflow-hidden transition-all duration-300 ${
                activeSlide === idx ? 'w-10 bg-white/25' : 'w-2.5 bg-white/30 hover:bg-white/60'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            >
              {activeSlide === idx && (
                <div
                  key={`prog-${curr.id}`}
                  className={`h-full w-full bg-[#E11D26] rounded-full ${isPaused ? '' : 'animate-slide-progress'}`}
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSlide(prev => (prev - 1 + slides.length) % slides.length)}
            className="p-2 rounded-full bg-black/60 hover:bg-[#C4151C] text-white border border-white/15 hover:border-[#C4151C] transition-all"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSlide(prev => (prev + 1) % slides.length)}
            className="p-2 rounded-full bg-black/60 hover:bg-[#C4151C] text-white border border-white/15 hover:border-[#C4151C] transition-all"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
