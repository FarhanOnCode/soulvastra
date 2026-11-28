import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 450);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="Scroll back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#111116]/90 hover:bg-[#C4151C] backdrop-blur-xl border border-white/15 hover:border-[#C4151C] text-white shadow-[0_8px_24px_rgba(0,0,0,0.8)] flex items-center justify-center transition-all duration-300 hover:-translate-y-1 active:scale-95 animate-fadeIn"
    >
      <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" />
    </button>
  );
};
