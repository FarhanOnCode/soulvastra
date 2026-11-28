import React from 'react';
import { Shield, Feather, Flame, ArrowRight, Layers, Award, Sparkles, MapPin } from 'lucide-react';
import { PageShell } from './PageShell';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const fabricSpecs = [
    {
      gsm: '280 GSM',
      title: 'Heavy Combed Jersey',
      usage: 'Oversized Boxy & Graphic Tees',
      feel: 'Structured crisp hand-feel that resists neck-rib baconing and holds wide shoulder drape.',
    },
    {
      gsm: '350 GSM',
      title: 'Mineral-Washed French Terry',
      usage: 'Acid Wash Crewnecks & Streetwear Layers',
      feel: 'Vintage matte patina achieved through multi-stage enzyme and mineral washes.',
    },
    {
      gsm: '420 GSM',
      title: 'Diagonal Loopback Fleece',
      usage: 'Shadow Cloak Hoodies & Pullovers',
      feel: 'Double-lined self-standing hood architecture built for warmth and permanence.',
    },
  ];

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="ATELIER PHILOSOPHY • 規律"
      title="Built On Discipline. Worn As Your Legacy."
      subtitle="THE SOUL VASTRA is an independent luxury streetwear label forged in Mumbai around architectural oversized silhouettes and uncompromising 280–420 GSM combed cotton mills."
      breadcrumbs={[{ label: 'About Us' }]}
      onNavigate={onNavigate}
      rightSlot={
        <a
          href="/collections/all"
          onClick={(e) => handleLink(e, '/collections/all')}
          className="btn-sheen inline-flex items-center gap-2 px-5 py-3 bg-[#C4151C] hover:bg-[#E11D26] text-white text-xs font-mono font-bold uppercase tracking-widest rounded-full transition-colors"
        >
          <span>Explore Archive</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      }
    >
      {/* Core 3 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-10">
        <div className="studio-card p-6 sm:p-8 rounded-2xl space-y-3">
          <div className="w-11 h-11 rounded-lg bg-[#16161B] border border-white/10 flex items-center justify-center text-[#E11D26]">
            <Flame className="w-5 h-5" />
          </div>
          <div className="text-[10px] font-mono text-[#E11D26] uppercase tracking-widest font-bold">PILLAR 01 • 規律</div>
          <h2 className="font-editorial text-xl font-bold uppercase text-white">Uncompromising Weight</h2>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Zero lightweight synthetic fillers. Every tee begins at 280 GSM pure combed cotton, scaling up to 420 GSM loopback French Terry.
          </p>
        </div>

        <div className="studio-card p-6 sm:p-8 rounded-2xl space-y-3">
          <div className="w-11 h-11 rounded-lg bg-[#16161B] border border-white/10 flex items-center justify-center text-[#E11D26]">
            <Feather className="w-5 h-5" />
          </div>
          <div className="text-[10px] font-mono text-[#E11D26] uppercase tracking-widest font-bold">PILLAR 02 • 力</div>
          <h2 className="font-editorial text-xl font-bold uppercase text-white">Architectural Silhouette</h2>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Engineered with dropped shoulder seams, boxy chest geometry, and thick double-needle collars so every piece frames your posture.
          </p>
        </div>

        <div className="studio-card p-6 sm:p-8 rounded-2xl space-y-3">
          <div className="w-11 h-11 rounded-lg bg-[#16161B] border border-white/10 flex items-center justify-center text-[#E11D26]">
            <Shield className="w-5 h-5" />
          </div>
          <div className="text-[10px] font-mono text-[#E11D26] uppercase tracking-widest font-bold">PILLAR 03 • 個性</div>
          <h2 className="font-editorial text-xl font-bold uppercase text-white">Artisanal Vintage Patina</h2>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Mineral and acid-wash finishing softens yarn surface tension while imparting muted obsidian tones that age gracefully.
          </p>
        </div>
      </div>

      {/* Mill & GSM Matrix */}
      <div className="studio-card p-6 sm:p-10 rounded-2xl mb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5 mb-6">
          <div>
            <div className="text-[10px] font-mono text-[#E11D26] uppercase tracking-widest font-bold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>TEXTILE ENGINEERING</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase text-white mt-1">
              Milled In Small Numbered Batches
            </h2>
          </div>
          <a
            href="/size-guide"
            onClick={(e) => handleLink(e, '/size-guide')}
            className="text-xs font-mono text-[#E11D26] hover:underline uppercase tracking-wider font-bold"
          >
            View Interactive Size Matrix &rarr;
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {fabricSpecs.map((spec) => (
            <div key={spec.gsm} className="p-5 rounded-xl bg-[#0B0B0F] border border-white/[0.07] space-y-2">
              <div className="text-xl font-mono font-bold text-[#E11D26]">{spec.gsm}</div>
              <h3 className="font-editorial text-base font-bold uppercase text-white">{spec.title}</h3>
              <div className="text-[11px] font-mono text-zinc-500 uppercase">{spec.usage}</div>
              <p className="text-xs text-zinc-400 leading-relaxed pt-1">{spec.feel}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mumbai Studio + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 studio-card p-6 sm:p-8 rounded-2xl flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
              <MapPin className="w-3.5 h-3.5" />
              <span>LOWER PAREL FLAGSHIP STUDIO • MUMBAI</span>
            </div>
            <h2 className="font-editorial text-2xl font-bold uppercase text-white">
              Designed In Mumbai. Shipped Nationwide.
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Every drop is inspected, folded inside our matte black garment dust bags, and dispatched within 24 hours from Studio 4, The Mill Compound, Lower Parel.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="/lookbook"
              onClick={(e) => handleLink(e, '/lookbook')}
              className="px-5 py-2.5 rounded-lg bg-[#141418] hover:bg-[#1E1E24] border border-white/15 text-xs font-mono font-bold uppercase tracking-wider text-white transition-colors"
            >
              View 2026 Lookbook
            </a>
            <a
              href="/contact"
              onClick={(e) => handleLink(e, '/contact')}
              className="px-5 py-2.5 rounded-lg bg-transparent hover:bg-white/5 border border-white/15 text-xs font-mono font-bold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors"
            >
              Contact Concierge
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 studio-card p-6 sm:p-8 rounded-2xl flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] uppercase tracking-widest font-bold">
            <Award className="w-4 h-4" />
            <span>THE SOUL PROMISE</span>
          </div>
          <ul className="space-y-3 text-xs font-mono text-zinc-300">
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#E11D26] shrink-0 mt-0.5" />
              <span>Zero mass-market restocks on seasonal numbered capsule art.</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#E11D26] shrink-0 mt-0.5" />
              <span>Complimentary 7-day doorstep reverse size exchanges across India.</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#E11D26] shrink-0 mt-0.5" />
              <span>High-density puff, crack-resistant screen, and woven neck labels built to last years.</span>
            </li>
          </ul>
          <a
            href="/faq"
            onClick={(e) => handleLink(e, '/faq')}
            className="text-xs font-mono text-[#E11D26] hover:underline uppercase font-bold tracking-wider pt-2"
          >
            Read Fabric &amp; Care FAQs &rarr;
          </a>
        </div>
      </div>
    </PageShell>
  );
};
