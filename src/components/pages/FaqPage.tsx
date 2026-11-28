import React, { useState } from 'react';
import { ChevronDown, Search, HelpCircle, ArrowRight } from 'lucide-react';
import { PageShell } from './PageShell';

interface FaqPageProps {
  onNavigate: (path: string) => void;
}

interface FaqItem {
  category: 'Sizing' | 'Fabric' | 'Shipping' | 'Returns' | 'Payments';
  q: string;
  a: string;
}

export const FaqPage: React.FC<FaqPageProps> = ({ onNavigate }) => {
  const [selectedCat, setSelectedCat] = useState<'All' | FaqItem['category']>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      category: 'Sizing',
      q: 'Should I size down or take my regular size for Oversized Tees?',
      a: 'Our 280 GSM Oversized Boxy Tees already feature dropped shoulders and a +2 to +3 inch chest allowance. Take your true size for the intended relaxed streetwear drape, size down one for a closer standard fit, or use our Interactive Fit Calculator on /size-guide.',
    },
    {
      category: 'Fabric',
      q: 'What does 280 GSM and 420 GSM mean for durability and weather?',
      a: 'GSM (grams per square meter) measures fabric density. Our 280 GSM pure combed cotton tees feel structured year-round without transparency or collar sag, while our 420 GSM diagonal loopback French Terry hoodies deliver heavy drape for winter and AC studios.',
    },
    {
      category: 'Fabric',
      q: 'How should I wash my acid-wash or high-density print garments?',
      a: 'Machine wash cold inside-out with mild detergent on a gentle cycle. Avoid bleach, tumble drying, or ironing directly over puff/screen prints. Always dry flat or on a wide padded hanger in shade.',
    },
    {
      category: 'Shipping',
      q: 'How fast is dispatch and delivery across India?',
      a: 'Orders placed before 2:00 PM IST dispatch within 24 hours from Mumbai. Metro cities (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Pune, Chennai) receive delivery in 2–3 business days; rest of India takes 3–5 business days.',
    },
    {
      category: 'Returns',
      q: 'How do 7-day size exchanges work?',
      a: 'First-time size exchanges are 100% free. Log your TSV Order Number on our Returns & Exchanges page within 7 days of delivery. As long as hangtags and the matte dust bag are intact, we arrange doorstep reverse pickup.',
    },
    {
      category: 'Payments',
      q: 'Do you support Cash on Delivery (COD) and Prepaid discounts?',
      a: 'Yes. We support Cash on Delivery across 19,000+ serviceable PIN codes, plus UPI/Card/Netbanking via PCI-DSS certified Razorpay. Prepaid orders unlock an extra 5% perk, and code SOUL10 takes 10% off orders above ₹1,999.',
    },
  ];

  const filtered = faqs.filter((item) => {
    const matchCat = selectedCat === 'All' || item.category === selectedCat;
    const qLower = searchTerm.toLowerCase().trim();
    const matchQuery = !qLower || item.q.toLowerCase().includes(qLower) || item.a.toLowerCase().includes(qLower);
    return matchCat && matchQuery;
  });

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="HELP CENTER & KNOWLEDGE BASE"
      title="Frequently Asked Questions"
      subtitle="Everything you need to know about heavyweight GSM fabrics, boxy fit proportions, express shipping, and hassle-free exchanges."
      breadcrumbs={[{ label: 'Help & FAQs' }]}
      onNavigate={onNavigate}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Filter + Search Bar */}
        <div className="studio-card p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Sizing', 'Fabric', 'Shipping', 'Returns', 'Payments'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCat(cat);
                  setOpenIdx(0);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider transition-colors ${
                  selectedCat === cat
                    ? 'bg-[#C4151C] text-white'
                    : 'bg-[#121216] text-zinc-400 hover:text-white border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter questions..."
              className="w-full bg-[#121216] border border-white/15 rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-[#C4151C]"
            />
          </div>
        </div>

        {/* Accordions */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="studio-card p-10 text-center rounded-2xl text-xs font-mono text-zinc-400">
              No matching FAQs found. Try another keyword or message our concierge.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="studio-card rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-[#E11D26] font-bold uppercase tracking-widest">
                        {item.category}
                      </span>
                      <div className="font-editorial text-base sm:text-lg font-bold text-white">{item.q}</div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-zinc-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#E11D26]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs sm:text-sm font-sans text-zinc-300 leading-relaxed border-t border-white/[0.06]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Concierge Callout */}
        <div className="studio-card p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-[#E11D26] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-editorial text-lg font-bold uppercase text-white">Still Have a Question?</h3>
              <p className="text-xs font-mono text-zinc-400 mt-1">
                Our Lower Parel atelier support team responds in under 2 hours.
              </p>
            </div>
          </div>
          <a
            href="/contact"
            onClick={(e) => handleLink(e, '/contact')}
            className="btn-sheen px-5 py-3 bg-[#C4151C] hover:bg-[#E11D26] text-white text-xs font-mono font-bold uppercase tracking-widest rounded-lg inline-flex items-center gap-2 shrink-0"
          >
            <span>Contact Concierge</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </PageShell>
  );
};
