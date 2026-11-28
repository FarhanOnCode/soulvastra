import React, { useState } from 'react';
import { RefreshCw, CheckCircle2, ShieldCheck, ArrowRight, Package } from 'lucide-react';
import { PageShell } from './PageShell';

interface ReturnsPageProps {
  onNavigate: (path: string) => void;
}

export const ReturnsPage: React.FC<ReturnsPageProps> = ({ onNavigate }) => {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [requestType, setRequestType] = useState<'exchange' | 'return'>('exchange');
  const [reason, setReason] = useState('Size Exchange — Need larger/smaller fit');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !email.trim()) return;
    setSubmittedRef(`RMA-${Date.now().toString().slice(-6)}`);
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="7-DAY NO-FRICTION GUARANTEE"
      title="Returns & Size Exchanges"
      subtitle="Free reverse pickup and instant size replacement within 7 calendar days of delivery on all unworn garments."
      breadcrumbs={[{ label: 'Returns & Exchanges' }]}
      onNavigate={onNavigate}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* 4-Step Flow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { step: 'STEP 01', title: 'Log Request', desc: 'Submit your TSV Order Number & desired size within 7 days of delivery.' },
              { step: 'STEP 02', title: 'Free Reverse Pickup', desc: 'Our courier collects your parcel directly from your doorstep in 24–48 hrs.' },
              { step: 'STEP 03', title: 'Studio QC Check', desc: 'Garment verified unworn, unwashed, with original hangtags & matte dust bag.' },
              { step: 'STEP 04', title: 'Instant Dispatch / Refund', desc: 'Replacement ships immediately, or refund settles to source in 3–5 business days.' },
            ].map((item) => (
              <div key={item.step} className="studio-card p-5 rounded-2xl space-y-2">
                <div className="text-[10px] font-mono text-[#E11D26] font-bold tracking-widest">{item.step}</div>
                <h2 className="font-editorial text-lg font-bold uppercase text-white">{item.title}</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Policy Rules */}
          <div className="studio-card p-6 sm:p-8 rounded-2xl space-y-4 text-xs sm:text-sm font-mono text-zinc-300">
            <h2 className="font-editorial text-xl font-bold uppercase text-white flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-[#E11D26]" />
              <span>Eligibility &amp; Guidelines</span>
            </h2>
            <ul className="space-y-3 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Free Size Exchanges:</strong> First size swap on any article carries zero reverse-pickup fee.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Condition Requirement:</strong> Unworn, unwashed, free of perfume/marks, with woven hangtag attached and matte dust bag intact.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">COD Refunds:</strong> Cash-on-Delivery order refunds are settled via instant UPI ID transfer or NEFT within 3–5 business days after QC.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Defective / Wrong Piece:</strong> Report with an unboxing photo within 48 hours of delivery for express zero-cost replacement.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Self-Serve Exchange Request Form */}
        <div className="lg:col-span-5 studio-card p-6 sm:p-8 rounded-2xl h-fit">
          {!submittedRef ? (
            <form onSubmit={handleSubmitRequest} className="space-y-4 text-xs font-mono">
              <div className="flex items-center gap-2 text-[#E11D26] font-bold uppercase tracking-widest text-[10px]">
                <Package className="w-4 h-4" />
                <span>SELF-SERVICE RMA PORTAL</span>
              </div>
              <h2 className="font-editorial text-2xl font-bold uppercase text-white">Initiate Return or Exchange</h2>
              <p className="text-zinc-400 font-sans text-xs">
                Log your return ticket below and our Lower Parel studio team will schedule a pickup automatically.
              </p>

              <div className="grid grid-cols-2 gap-2">
                {(['exchange', 'return'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setRequestType(t)}
                    className={`py-2.5 rounded-lg border font-bold uppercase transition-colors ${
                      requestType === t
                        ? 'bg-[#C4151C] text-white border-[#C4151C]'
                        : 'bg-[#121216] text-zinc-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {t === 'exchange' ? 'Size Exchange' : 'Refund Return'}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">ORDER NUMBER *</label>
                <input
                  type="text"
                  required
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                  placeholder="TSV-123456"
                  className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white uppercase placeholder-zinc-600 focus:outline-none focus:border-[#C4151C]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">EMAIL USED AT CHECKOUT *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white placeholder-zinc-600 focus:outline-none focus:border-[#C4151C]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">REASON / DETAILS</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white focus:outline-none focus:border-[#C4151C]"
                >
                  <option>Size Exchange — Need larger/smaller fit</option>
                  <option>Received wrong item or size</option>
                  <option>Manufacturing or print defect</option>
                  <option>Silhouette did not suit my preference</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-sheen w-full py-3.5 bg-[#C4151C] hover:bg-[#E11D26] text-white font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <span>Submit {requestType} Ticket</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-950/40 border border-emerald-700/60 flex items-center justify-center mx-auto text-emerald-400">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-widest">
                TICKET REGISTERED: {submittedRef}
              </div>
              <h3 className="font-editorial text-2xl font-bold uppercase text-white">Pickup Request Logged</h3>
              <p className="text-xs font-mono text-zinc-400 leading-relaxed">
                We&apos;ve registered <strong className="text-white">{orderNumber}</strong> for a {requestType}. Confirmation details have been queued for <strong className="text-white">{email}</strong>.
              </p>
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setOrderNumber('');
                  }}
                  className="px-5 py-2.5 bg-[#141418] hover:bg-white/10 border border-white/15 text-xs font-mono font-bold uppercase rounded-lg text-white"
                >
                  Submit Another Request
                </button>
                <a
                  href="/size-guide"
                  onClick={(e) => handleLink(e, '/size-guide')}
                  className="text-xs font-mono text-[#E11D26] hover:underline"
                >
                  Check Fit &amp; Sizing Calculator &rarr;
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
};
