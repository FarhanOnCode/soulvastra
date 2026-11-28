import React from 'react';
import { Truck, Zap, Shirt, RotateCcw } from 'lucide-react';

interface TrustPillarsBarProps {
  className?: string;
}

export const TrustPillarsBar: React.FC<TrustPillarsBarProps> = ({ className = '' }) => {
  const pillars = [
    {
      icon: Truck,
      title: 'SHIPPING WITHIN 48 HOURS',
      description: 'Your order dispatches from our Mumbai atelier within 48 hours of confirmation.'
    },
    {
      icon: Zap,
      title: 'EXTRA 5% OFF PREPAID',
      description: 'Save 5% instantly at checkout on all UPI, Credit/Debit Card, and Net Banking orders.'
    },
    {
      icon: Shirt,
      title: '280–420 GSM COMBED COTTON',
      description: 'Custom-milled pre-shrunk loopback French Terry built to retain boxy drape.'
    },
    {
      icon: RotateCcw,
      title: '7-DAY EASY EXCHANGES',
      description: 'Hassle-free doorstep reverse pickup across 28,000+ Indian postal pincodes.'
    }
  ];

  return (
    <section className={`py-10 sm:py-14 2xl:py-16 bg-[#060608] border-b border-white/[0.06] ${className}`}>
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 2xl:gap-7">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="studio-card group text-center p-4 sm:p-6 2xl:p-7 rounded-xl flex flex-col items-center"
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#151519] border border-white/10 group-hover:border-[#C4151C]/60 group-hover:bg-[#C4151C]/15 flex items-center justify-center text-[#E11D26] mb-3.5 transition-all duration-300 group-hover:scale-110">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#F5F3EE] mb-1.5 leading-snug">
                  {pillar.title}
                </h4>
                <p className="text-[11px] sm:text-xs font-sans text-zinc-400 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
