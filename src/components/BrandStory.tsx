import React from 'react';
import { Shield, Feather, Flame } from 'lucide-react';

export const BrandStory: React.FC = () => {
  return (
    <section id="brand-story" className="relative py-16 sm:py-24 2xl:py-28 bg-[#08080B] border-t border-white/[0.06] overflow-hidden">
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[280px] bg-red-950/20 filter blur-[120px] pointer-events-none" />

      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10 relative z-10">
        
        {/* Brand Headline */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#121216] border border-white/10 rounded-full mb-3">
            <span className="font-jp text-xs text-[#E11D26]">生来の力、永遠の遺産</span>
            <span className="text-zinc-600">•</span>
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">PHILOSOPHY</span>
          </div>

          <h2 className="font-editorial text-2xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-[#F5F3EE] leading-tight">
            Built On Discipline. <br />
            Worn As Your Legacy.
          </h2>

          <p className="mt-4 sm:mt-5 text-xs sm:text-sm lg:text-base text-zinc-400 font-sans leading-relaxed">
            THE SOUL VASTRA was born from a refusal to compromise on fabric weight, silhouette integrity, and cultural soul.
            We blend ancient samurai discipline with modern oversized luxury streetwear culture.
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
          
          {/* Pillar 1 */}
          <div className="studio-card p-6 sm:p-8 rounded-xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-lg bg-[#16161B] border border-white/10 group-hover:border-[#C4151C]/50 flex items-center justify-center mb-5 text-[#E11D26] transition-transform duration-300 group-hover:scale-110">
              <Flame className="w-6 h-6" />
            </div>
            <div className="text-[10px] sm:text-[11px] font-mono text-[#E11D26] uppercase tracking-widest font-bold mb-1">
              PILLAR 01 • 規律
            </div>
            <h3 className="font-editorial text-lg sm:text-xl font-bold uppercase text-[#F5F3EE] mb-2.5">
              Uncompromising Weight
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              We never use lightweight polyester blends. All our tees start at an immovable 280 GSM combed cotton, and our hoodies scale up to 420 GSM diagonal loopback French Terry.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="studio-card p-6 sm:p-8 rounded-xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-lg bg-[#16161B] border border-white/10 group-hover:border-[#C4151C]/50 flex items-center justify-center mb-5 text-[#E11D26] transition-transform duration-300 group-hover:scale-110">
              <Feather className="w-6 h-6" />
            </div>
            <div className="text-[10px] sm:text-[11px] font-mono text-[#E11D26] uppercase tracking-widest font-bold mb-1">
              PILLAR 02 • 力
            </div>
            <h3 className="font-editorial text-lg sm:text-xl font-bold uppercase text-[#F5F3EE] mb-2.5">
              Architectural Silhouette
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Our patterns are engineered with dropped shoulders, wide chest proportions, and thick double-needle collar ribbing so each garment drapes with commanding presence.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="studio-card p-6 sm:p-8 rounded-xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-lg bg-[#16161B] border border-white/10 group-hover:border-[#C4151C]/50 flex items-center justify-center mb-5 text-[#E11D26] transition-transform duration-300 group-hover:scale-110">
              <Shield className="w-6 h-6" />
            </div>
            <div className="text-[10px] sm:text-[11px] font-mono text-[#E11D26] uppercase tracking-widest font-bold mb-1">
              PILLAR 03 • 個性
            </div>
            <h3 className="font-editorial text-lg sm:text-xl font-bold uppercase text-[#F5F3EE] mb-2.5">
              Artisanal Vintage Patina
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Through stone, mineral, and acid wash cycles, every article acquires an authentic faded character that softens and evolves with wear, making each piece uniquely yours.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
