import React from 'react';
import { ArrowRight, Flame, Sparkles } from 'lucide-react';
import { PageShell } from './PageShell';
import { CommunityLookbook } from '../CommunityLookbook';

interface LookbookPageProps {
  onNavigate: (path: string) => void;
}

export const LookbookPage: React.FC<LookbookPageProps> = ({ onNavigate }) => {
  const capsules = [
    {
      tag: 'CAPSULE 01 • ARCHIVE 2026',
      title: 'Veni Vidi Vici Signature',
      desc: '280 GSM obsidian boxy silhouette featuring gothic typography and high-density tonal printwork.',
      image: '/uploads/tsv_Black_T-Shirt_with_Veni_Vidi_Vici_Print_1792918624327_cabc38ab.png',
      path: '/products/veni-vidi-vici-oversized-tee',
      categoryPath: '/collections/oversized-tees',
    },
    {
      tag: 'CAPSULE 02 • MOTORSPORT',
      title: 'Tokyo Drift Backprint',
      desc: 'Late-night Touge graphics rendered over heavyweight bio-washed combed cotton jerseys.',
      image: '/uploads/tsv_car_1795362404999_ca332a21.jpg',
      path: '/products/tokyo-drift-oversized-tee',
      categoryPath: '/collections/graphic-tees',
    },
    {
      tag: 'CAPSULE 03 • UTILITY',
      title: 'Cyber Ronin & Void Utility',
      desc: '380–420 GSM mineral-washed pullovers engineered for structured drape and stark contrast.',
      image: '/uploads/tsv_gun_1795362400723_03b7e728.jpeg',
      path: '/products/void-utility-pullover',
      categoryPath: '/collections/sweatshirts',
    },
  ];

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="EDITORIAL CAMPAIGN • VOL. IV"
      title="2026 Archive Lookbook"
      subtitle="Captured across Mumbai, Delhi, and Bengaluru — explore our signature heavyweight capsules styled on the street."
      breadcrumbs={[{ label: 'Lookbook' }]}
      onNavigate={onNavigate}
      rightSlot={
        <a
          href="/rail"
          onClick={(e) => handleLink(e, '/rail')}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#141418] hover:bg-[#C4151C] border border-white/15 hover:border-[#C4151C] text-white text-xs font-mono font-bold uppercase tracking-widest rounded-full transition-colors"
        >
          <Sparkles className="w-4 h-4 text-[#E11D26]" />
          <span>Open 3D Atelier Rail</span>
        </a>
      }
    >
      {/* Featured Capsule Editorial Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        {capsules.map((cap) => (
          <div key={cap.title} className="studio-card group rounded-2xl overflow-hidden flex flex-col">
            <a
              href={cap.path}
              onClick={(e) => handleLink(e, cap.path)}
              className="relative aspect-[4/5] bg-[#0B0B0F] overflow-hidden block"
            >
              <img
                src={cap.image}
                alt={cap.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-[0.9] contrast-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08080B] via-black/20 to-transparent" />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/75 border border-white/15 text-[10px] font-mono font-bold text-[#E11D26] uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-3 h-3" />
                <span>{cap.tag}</span>
              </div>
            </a>

            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-bold uppercase text-white">{cap.title}</h2>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{cap.desc}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs font-mono">
                <a
                  href={cap.path}
                  onClick={(e) => handleLink(e, cap.path)}
                  className="text-white hover:text-[#E11D26] font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                >
                  <span>Shop Featured Piece</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={cap.categoryPath}
                  onClick={(e) => handleLink(e, cap.categoryPath)}
                  className="text-zinc-400 hover:text-white underline"
                >
                  All Drop
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Community Styled Wall */}
      <CommunityLookbook
        className="rounded-2xl border border-white/[0.06]"
        onOpenProduct={(slugOrId) => onNavigate(`/products/${slugOrId}`)}
      />
    </PageShell>
  );
};
