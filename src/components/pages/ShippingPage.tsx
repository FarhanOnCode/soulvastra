import React from 'react';
import { Truck, Clock, ShieldCheck, PackageCheck, ArrowRight, Sparkles } from 'lucide-react';
import { PageShell } from './PageShell';
import { PincodeChecker } from '../PincodeChecker';

interface ShippingPageProps {
  onNavigate: (path: string) => void;
}

export const ShippingPage: React.FC<ShippingPageProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="LOGISTICS & DISPATCH SLA"
      title="Shipping & Delivery"
      subtitle="Dispatched within 24 hours from our Mumbai Mill Studio via Delhivery Air Express & Bluedart Priority across 19,000+ Indian PIN codes."
      breadcrumbs={[{ label: 'Shipping & Delivery' }]}
      onNavigate={onNavigate}
      rightSlot={
        <a
          href="/track"
          onClick={(e) => handleLink(e, '/track')}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#C4151C] hover:bg-[#E11D26] text-white text-xs font-mono font-bold uppercase tracking-widest rounded-full transition-colors"
        >
          <Truck className="w-4 h-4" />
          <span>Track Consignment</span>
        </a>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Rate Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="studio-card p-6 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-400 font-bold uppercase">ORDERS ₹1,999+</span>
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-editorial text-2xl font-bold text-white">FREE EXPRESS AIR</div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Complimentary tracked pan-India courier shipping on all orders at or above ₹1,999.
              </p>
            </div>

            <div className="studio-card p-6 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#E11D26] font-bold uppercase">PREPAID BENEFIT</span>
                <ShieldCheck className="w-4 h-4 text-[#E11D26]" />
              </div>
              <div className="font-editorial text-2xl font-bold text-white">EXTRA 5% OFF + PRIORITY</div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Pay via UPI, cards, or Razorpay for priority warehouse allocation and faster dispatch.
              </p>
            </div>
          </div>

          {/* Delivery SLAs */}
          <div className="studio-card p-6 sm:p-8 rounded-2xl space-y-5 text-xs sm:text-sm font-mono text-zinc-300">
            <h2 className="font-editorial text-xl sm:text-2xl font-bold uppercase text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#E11D26]" />
              <span>Dispatch &amp; Transit Timelines</span>
            </h2>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0B0B0F] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-white uppercase">Mumbai Metropolitan Region</div>
                  <div className="text-xs text-zinc-400">Same-day / Next-business-day express courier handover</div>
                </div>
                <span className="px-3 py-1 bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 rounded font-bold text-xs self-start sm:self-center">
                  1–2 DAYS
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#0B0B0F] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-white uppercase">Major Indian Metros</div>
                  <div className="text-xs text-zinc-400">Delhi NCR, Bengaluru, Hyderabad, Pune, Chennai, Kolkata</div>
                </div>
                <span className="px-3 py-1 bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 rounded font-bold text-xs self-start sm:self-center">
                  2–3 DAYS
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#0B0B0F] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-white uppercase">Rest of India &amp; Remote PINs</div>
                  <div className="text-xs text-zinc-400">Surface &amp; air multimodal coverage across Tier-2/3 cities</div>
                </div>
                <span className="px-3 py-1 bg-amber-950/40 text-amber-300 border border-amber-800/40 rounded font-bold text-xs self-start sm:self-center">
                  3–5 DAYS
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2 text-xs text-zinc-400">
              <div className="flex items-center gap-2 text-white font-bold">
                <PackageCheck className="w-4 h-4 text-[#E11D26]" />
                <span>Atelier Packaging Standard</span>
              </div>
              <p className="leading-relaxed">
                Every heavyweight article is steamed, QC-stamped, sealed inside our reusable matte black garment dust bag, and shipped in tamper-evident monochrome archive mailers.
              </p>
            </div>
          </div>
        </div>

        {/* Live Pincode Checker & Self-Service */}
        <div className="lg:col-span-5 space-y-6">
          <div className="studio-card p-6 sm:p-7 rounded-2xl space-y-4">
            <h2 className="font-editorial text-xl font-bold uppercase text-white">
              Verify Your PIN Code Serviceability
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Check live courier estimated arrival date and Cash-on-Delivery eligibility for your delivery address.
            </p>
            <PincodeChecker />
          </div>

          <div className="studio-card p-6 rounded-2xl text-xs font-mono space-y-3">
            <h3 className="font-editorial text-base font-bold uppercase text-white">Related Logistics Resources</h3>
            <a
              href="/track"
              onClick={(e) => handleLink(e, '/track')}
              className="flex items-center justify-between p-3 rounded-lg bg-[#0B0B0F] hover:bg-white/5 border border-white/10 text-zinc-200 transition-colors"
            >
              <span>Live Order Radar (/track)</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#E11D26]" />
            </a>
            <a
              href="/returns"
              onClick={(e) => handleLink(e, '/returns')}
              className="flex items-center justify-between p-3 rounded-lg bg-[#0B0B0F] hover:bg-white/5 border border-white/10 text-zinc-200 transition-colors"
            >
              <span>7-Day Returns &amp; Size Exchanges</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#E11D26]" />
            </a>
          </div>
        </div>
      </div>
    </PageShell>
  );
};
