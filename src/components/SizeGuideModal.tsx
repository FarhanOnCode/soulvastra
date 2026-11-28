import React, { useState, useEffect } from 'react';
import { X, Ruler, Check } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFullPage?: () => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose, onOpenFullPage }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const [unit, setUnit] = useState<'inches' | 'cm'>('inches');

  const measurements = [
    { size: 'XS', chestIn: '42', chestCm: '107', lengthIn: '27.5', lengthCm: '70', shoulderIn: '20.5', shoulderCm: '52', sleeveIn: '8.5', sleeveCm: '21.5' },
    { size: 'S',  chestIn: '44', chestCm: '112', lengthIn: '28.5', lengthCm: '72', shoulderIn: '21.5', shoulderCm: '54.5', sleeveIn: '9.0', sleeveCm: '23' },
    { size: 'M',  chestIn: '46', chestCm: '117', lengthIn: '29.5', lengthCm: '75', shoulderIn: '22.5', shoulderCm: '57', sleeveIn: '9.5', sleeveCm: '24' },
    { size: 'L',  chestIn: '48', chestCm: '122', lengthIn: '30.5', lengthCm: '77.5', shoulderIn: '23.5', shoulderCm: '60', sleeveIn: '10.0', sleeveCm: '25.5' },
    { size: 'XL', chestIn: '50', chestCm: '127', lengthIn: '31.5', lengthCm: '80', shoulderIn: '24.5', shoulderCm: '62', sleeveIn: '10.5', sleeveCm: '26.5' },
    { size: 'XXL',chestIn: '52', chestCm: '132', lengthIn: '32.5', lengthCm: '82.5', shoulderIn: '25.5', shoulderCm: '65', sleeveIn: '11.0', sleeveCm: '28' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#0D0D0D] border border-[#2E2E2E] rounded-xl p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-[#181818] hover:bg-[#252525] border border-[#333] text-gray-300 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <Ruler className="w-5 h-5 text-[#C4151C]" />
          <h2 className="font-editorial text-xl sm:text-2xl font-bold uppercase tracking-tight text-white">
            Fit &amp; Sizing Matrix
          </h2>
        </div>
        <p className="text-xs text-[#999] font-mono mb-6">
          All THE SOUL VASTRA silhouettes are intentionally cut oversized with dropped shoulders.
        </p>

        {/* Unit Selector */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-mono text-gray-400">MEASUREMENT UNIT:</span>
          <div className="inline-flex p-0.5 bg-[#141414] border border-[#303030] rounded-full">
            <button
              onClick={() => setUnit('inches')}
              className={`px-3 py-1 text-xs font-mono font-bold rounded-full ${
                unit === 'inches' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'
              }`}
            >
              INCHES
            </button>
            <button
              onClick={() => setUnit('cm')}
              className={`px-3 py-1 text-xs font-mono font-bold rounded-full ${
                unit === 'cm' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'
              }`}
            >
              CENTIMETERS (CM)
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-[#222] rounded-lg">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#141414] text-white uppercase border-b border-[#222]">
              <tr>
                <th className="p-3">Size</th>
                <th className="p-3">Chest Width</th>
                <th className="p-3">Body Length</th>
                <th className="p-3">Shoulder</th>
                <th className="p-3">Sleeve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1C1C] text-gray-300">
              {measurements.map((m) => (
                <tr key={m.size} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-[#C4151C]">{m.size}</td>
                  <td className="p-3">{unit === 'inches' ? `${m.chestIn}"` : `${m.chestCm} cm`}</td>
                  <td className="p-3">{unit === 'inches' ? `${m.lengthIn}"` : `${m.lengthCm} cm`}</td>
                  <td className="p-3">{unit === 'inches' ? `${m.shoulderIn}"` : `${m.shoulderCm} cm`}</td>
                  <td className="p-3">{unit === 'inches' ? `${m.sleeveIn}"` : `${m.sleeveCm} cm`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recommendations */}
        <div className="mt-6 p-4 bg-[#141414] border border-[#252525] rounded-lg text-xs space-y-1.5 text-gray-400">
          <div className="flex items-center gap-2 text-white font-bold font-mono">
            <Check className="w-4 h-4 text-[#C4151C]" />
            <span>HOW WE RECOMMEND SIZING:</span>
          </div>
          <p>• <strong>For standard relaxed streetwear:</strong> Take your true size.</p>
          <p>• <strong>For fitted look:</strong> Size down one size.</p>
          <p>• <strong>For hyper-oversized runway aesthetic:</strong> Size up one size.</p>
          {onOpenFullPage && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullPage();
              }}
              className="mt-2 inline-block text-[#C4151C] hover:underline font-mono font-bold pt-1"
            >
              Open Full Interactive Fit Calculator Page (/size-guide) &rarr;
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
