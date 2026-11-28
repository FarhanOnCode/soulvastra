import React, { useState } from 'react';
import { Ruler, Check, Sparkles, ArrowRight } from 'lucide-react';
import { PageShell } from './PageShell';

interface SizeGuidePageProps {
  onNavigate: (path: string) => void;
}

export const SizeGuidePage: React.FC<SizeGuidePageProps> = ({ onNavigate }) => {
  const [unit, setUnit] = useState<'inches' | 'cm'>('inches');
  const [garmentType, setGarmentType] = useState<'tees' | 'hoodies' | 'tanks'>('tees');
  const [heightCm, setHeightCm] = useState<string>('175');
  const [weightKg, setWeightKg] = useState<string>('70');
  const [fitPref, setFitPref] = useState<'fitted' | 'relaxed' | 'hyper'>('relaxed');

  const matrices = {
    tees: [
      { size: 'XS', chestIn: '42', chestCm: '107', lengthIn: '27.5', lengthCm: '70', shoulderIn: '20.5', shoulderCm: '52', sleeveIn: '8.5', sleeveCm: '21.5' },
      { size: 'S', chestIn: '44', chestCm: '112', lengthIn: '28.5', lengthCm: '72', shoulderIn: '21.5', shoulderCm: '54.5', sleeveIn: '9.0', sleeveCm: '23' },
      { size: 'M', chestIn: '46', chestCm: '117', lengthIn: '29.5', lengthCm: '75', shoulderIn: '22.5', shoulderCm: '57', sleeveIn: '9.5', sleeveCm: '24' },
      { size: 'L', chestIn: '48', chestCm: '122', lengthIn: '30.5', lengthCm: '77.5', shoulderIn: '23.5', shoulderCm: '60', sleeveIn: '10.0', sleeveCm: '25.5' },
      { size: 'XL', chestIn: '50', chestCm: '127', lengthIn: '31.5', lengthCm: '80', shoulderIn: '24.5', shoulderCm: '62', sleeveIn: '10.5', sleeveCm: '26.5' },
      { size: 'XXL', chestIn: '52', chestCm: '132', lengthIn: '32.5', lengthCm: '82.5', shoulderIn: '25.5', shoulderCm: '65', sleeveIn: '11.0', sleeveCm: '28' },
    ],
    hoodies: [
      { size: 'XS', chestIn: '44', chestCm: '112', lengthIn: '26.5', lengthCm: '67', shoulderIn: '22.0', shoulderCm: '56', sleeveIn: '22.5', sleeveCm: '57' },
      { size: 'S', chestIn: '46', chestCm: '117', lengthIn: '27.5', lengthCm: '70', shoulderIn: '23.0', shoulderCm: '58.5', sleeveIn: '23.0', sleeveCm: '58.5' },
      { size: 'M', chestIn: '48', chestCm: '122', lengthIn: '28.5', lengthCm: '72.5', shoulderIn: '24.0', shoulderCm: '61', sleeveIn: '23.5', sleeveCm: '59.5' },
      { size: 'L', chestIn: '50', chestCm: '127', lengthIn: '29.5', lengthCm: '75', shoulderIn: '25.0', shoulderCm: '63.5', sleeveIn: '24.0', sleeveCm: '61' },
      { size: 'XL', chestIn: '52', chestCm: '132', lengthIn: '30.5', lengthCm: '77.5', shoulderIn: '26.0', shoulderCm: '66', sleeveIn: '24.5', sleeveCm: '62' },
      { size: 'XXL', chestIn: '54', chestCm: '137', lengthIn: '31.5', lengthCm: '80', shoulderIn: '27.0', shoulderCm: '68.5', sleeveIn: '25.0', sleeveCm: '63.5' },
    ],
    tanks: [
      { size: 'XS', chestIn: '40', chestCm: '102', lengthIn: '26.5', lengthCm: '67', shoulderIn: '15.0', shoulderCm: '38', sleeveIn: '—', sleeveCm: '—' },
      { size: 'S', chestIn: '42', chestCm: '107', lengthIn: '27.5', lengthCm: '70', shoulderIn: '16.0', shoulderCm: '40.5', sleeveIn: '—', sleeveCm: '—' },
      { size: 'M', chestIn: '44', chestCm: '112', lengthIn: '28.5', lengthCm: '72.5', shoulderIn: '17.0', shoulderCm: '43', sleeveIn: '—', sleeveCm: '—' },
      { size: 'L', chestIn: '46', chestCm: '117', lengthIn: '29.5', lengthCm: '75', shoulderIn: '18.0', shoulderCm: '46', sleeveIn: '—', sleeveCm: '—' },
      { size: 'XL', chestIn: '48', chestCm: '122', lengthIn: '30.5', lengthCm: '77.5', shoulderIn: '19.0', shoulderCm: '48', sleeveIn: '—', sleeveCm: '—' },
      { size: 'XXL', chestIn: '50', chestCm: '127', lengthIn: '31.5', lengthCm: '80', shoulderIn: '20.0', shoulderCm: '51', sleeveIn: '—', sleeveCm: '—' },
    ],
  };

  const calculateRecommendedSize = () => {
    const h = Number(heightCm) || 175;
    const w = Number(weightKg) || 70;
    const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    let idx = 2; // M baseline
    if (w < 55 && h < 166) idx = 0;
    else if (w < 64 && h < 173) idx = 1;
    else if (w < 74 && h < 180) idx = 2;
    else if (w < 84 && h < 186) idx = 3;
    else if (w < 96) idx = 4;
    else idx = 5;

    if (fitPref === 'fitted') idx = Math.max(0, idx - 1);
    if (fitPref === 'hyper') idx = Math.min(5, idx + 1);
    return sizes[idx];
  };

  const recommended = calculateRecommendedSize();

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="FIT & SIZING MATRIX"
      title="Size & Fit Architecture"
      subtitle="All THE SOUL VASTRA silhouettes are intentionally drafted with dropped shoulders and boxy chest proportions. Tolerance ±0.5 inches across batches."
      breadcrumbs={[{ label: 'Size & Fit Guide' }]}
      onNavigate={onNavigate}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Measurement Table */}
        <div className="lg:col-span-8 studio-card p-6 sm:p-8 rounded-2xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'tees', label: 'Oversized Tees (280 GSM)' },
                { id: 'hoodies', label: '420 GSM Hoodies & Sweats' },
                { id: 'tanks', label: 'Street Tanks' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setGarmentType(t.id as any)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                    garmentType === t.id
                      ? 'bg-[#C4151C] text-white'
                      : 'bg-[#121216] text-zinc-400 hover:text-white border border-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="inline-flex p-0.5 bg-[#121216] border border-white/15 rounded-full">
              <button
                type="button"
                onClick={() => setUnit('inches')}
                className={`px-3.5 py-1 text-xs font-mono font-bold rounded-full ${
                  unit === 'inches' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                INCHES
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-3.5 py-1 text-xs font-mono font-bold rounded-full ${
                  unit === 'cm' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                CM
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-white/10 rounded-xl">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#121216] text-white uppercase border-b border-white/10">
                <tr>
                  <th className="p-3.5">Size</th>
                  <th className="p-3.5">Chest Width</th>
                  <th className="p-3.5">Body Length</th>
                  <th className="p-3.5">Shoulder</th>
                  <th className="p-3.5">Sleeve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-zinc-300">
                {matrices[garmentType].map((m) => (
                  <tr key={m.size} className="hover:bg-white/[0.03] transition-colors">
                    <td className="p-3.5 font-bold text-[#E11D26]">{m.size}</td>
                    <td className="p-3.5">{unit === 'inches' ? `${m.chestIn}"` : `${m.chestCm} cm`}</td>
                    <td className="p-3.5">{unit === 'inches' ? `${m.lengthIn}"` : `${m.lengthCm} cm`}</td>
                    <td className="p-3.5">{unit === 'inches' ? `${m.shoulderIn}"` : `${m.shoulderCm} cm`}</td>
                    <td className="p-3.5">
                      {m.sleeveIn === '—' ? '—' : unit === 'inches' ? `${m.sleeveIn}"` : `${m.sleeveCm} cm`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* How to Measure Tips */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[#0B0B0F] border border-white/[0.08] space-y-1">
              <div className="font-bold text-white uppercase">01. Chest Round</div>
              <p className="text-zinc-400 leading-relaxed">Lay your favorite tee flat, measure across 1 inch below armhole &times; 2.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0B0B0F] border border-white/[0.08] space-y-1">
              <div className="font-bold text-white uppercase">02. Body Length</div>
              <p className="text-zinc-400 leading-relaxed">Measure vertically from highest point of shoulder next to collar down to bottom hem.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0B0B0F] border border-white/[0.08] space-y-1">
              <div className="font-bold text-white uppercase">03. Dropped Shoulder</div>
              <p className="text-zinc-400 leading-relaxed">Cut wide to fall cleanly off your shoulder bone for balanced boxy framing.</p>
            </div>
          </div>
        </div>

        {/* Interactive Fit Calculator */}
        <div className="lg:col-span-4 space-y-6">
          <div className="studio-card p-6 sm:p-7 rounded-2xl space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono text-[#E11D26] uppercase font-bold tracking-widest">
              <Ruler className="w-4 h-4" />
              <span>INTERACTIVE FIT CALCULATOR</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div>
                <label className="block text-zinc-400 mb-1.5">HEIGHT (CM)</label>
                <input
                  type="number"
                  min={140}
                  max={215}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full bg-[#121216] border border-white/15 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1.5">WEIGHT (KG)</label>
                <input
                  type="number"
                  min={40}
                  max={140}
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full bg-[#121216] border border-white/15 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                />
              </div>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <span className="block text-zinc-400">DRAPE PREFERENCE:</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'fitted', label: 'Cleaner Fit' },
                  { id: 'relaxed', label: 'Oversized' },
                  { id: 'hyper', label: 'Hyper Boxy' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFitPref(opt.id as any)}
                    className={`py-2 px-2 rounded-lg border text-[11px] font-bold transition-colors ${
                      fitPref === opt.id
                        ? 'bg-[#C4151C] text-white border-[#C4151C]'
                        : 'bg-[#121216] text-zinc-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-gradient-to-br from-[#161214] to-[#0B0B0F] border border-[#C4151C]/40 text-center space-y-1.5">
              <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">RECOMMENDED ARCHIVE SIZE</div>
              <div className="font-editorial text-4xl font-bold text-white">{recommended}</div>
              <div className="text-[11px] font-mono text-emerald-400 flex items-center justify-center gap-1 pt-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Free 7-Day Size Exchanges Available</span>
              </div>
            </div>

            <a
              href="/collections/oversized-tees"
              onClick={(e) => handleLink(e, '/collections/oversized-tees')}
              className="btn-sheen w-full py-3 rounded-lg bg-[#C4151C] hover:bg-[#E11D26] text-white text-xs font-mono font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
            >
              <span>Shop Size {recommended} Drops</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="studio-card p-5 rounded-2xl text-xs font-mono text-zinc-400 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold">
              <Check className="w-4 h-4 text-[#E11D26]" />
              <span>STILL UNSURE?</span>
            </div>
            <p className="leading-relaxed">
              Send your height, weight, and preferred fit on WhatsApp or via our Concierge page for a manual sizing check before ordering.
            </p>
            <a
              href="/contact"
              onClick={(e) => handleLink(e, '/contact')}
              className="inline-block text-[#E11D26] hover:underline font-bold pt-1"
            >
              Message Sizing Concierge &rarr;
            </a>
          </div>
        </div>
      </div>
    </PageShell>
  );
};
