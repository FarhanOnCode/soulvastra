import React from 'react';

interface MarqueeTickerProps {
  className?: string;
}

export const MarqueeTicker: React.FC<MarqueeTickerProps> = ({ className = '' }) => {
  const items = [
    'THE SOUL VASTRA',
    'あなたの遺産を着る',
    'WEAR YOUR LEGACY',
    '280–420 GSM CUSTOM FRENCH TERRY',
    'RONIN ARCHIVE 2026',
    'HEAVYWEIGHT STREETWEAR',
    'DISCIPLINE • STRENGTH • INDIVIDUALITY',
    'AUTONOMOUS ARCHIVE',
    'PRE-SHRUNK ORGANIC COTTON',
    'LIMITED EDITION ARTISANAL WASH',
  ];

  return (
    <div className={`relative w-full overflow-hidden bg-[#0D0D0D] border-y border-[#262626] py-3.5 select-none ${className}`}>
      {/* Subtle edge fades */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#0D0D0D] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#0D0D0D] to-transparent z-10 pointer-events-none" />

      <div className="flex w-fit whitespace-nowrap animate-marquee">
        <div className="flex items-center space-x-10">
          {items.map((item, idx) => (
            <div key={`m1-${idx}`} className="flex items-center space-x-10">
              <span className="text-xs sm:text-sm font-mono tracking-[0.25em] uppercase text-[#CCCCCC] font-semibold">
                {item}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C4151C]" />
            </div>
          ))}
        </div>

        <div className="flex items-center space-x-10 ml-10">
          {items.map((item, idx) => (
            <div key={`m2-${idx}`} className="flex items-center space-x-10">
              <span className="text-xs sm:text-sm font-mono tracking-[0.25em] uppercase text-[#CCCCCC] font-semibold">
                {item}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C4151C]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
