import React, { useState, useEffect } from 'react';
import { Star, Quote, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  city: string;
  article: string;
  slug: string;
}

interface TestimonialsCarouselProps {
  onOpenProduct?: (slugOrId: string) => void;
}

export const TestimonialsCarousel: React.FC<TestimonialsCarouselProps> = ({ onOpenProduct }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const testimonials: TestimonialItem[] = [
    {
      id: 't1',
      quote: 'So much more worth it than buying a ₹2,500 tee from Zara or H&M. The 280 GSM loopback fabric actually holds a boxy drape instead of clinging.',
      author: 'Arjun Malhotra',
      city: 'Mumbai',
      article: 'VENI-VIDI-VICI OVERSIZED TEE',
      slug: 'veni-vidi-vici-oversized-tee'
    },
    {
      id: 't2',
      quote: 'The 420 GSM Shadow Cloak Hoodie is genuinely unreal. Double-lined hood stands up completely on its own and the packaging felt like an international luxury label.',
      author: 'Saumya Raj',
      city: 'Bengaluru',
      article: 'SHADOW CLOAK 420 GSM HOODIE',
      slug: 'shadow-cloak-420-gsm-hoodie'
    },
    {
      id: 't3',
      quote: 'Ordered the Ronin Oversized Tee with the prepaid 5% off and got next-day delivery in Delhi. Zero shrinkage after three cold washes.',
      author: 'Kabir Rathore',
      city: 'New Delhi',
      article: 'RONIN OVERSIZED HEAVYWEIGHT TEE',
      slug: 'ronin-oversized-heavyweight-tee'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const current = testimonials[activeIndex];

  return (
    <section className="py-12 sm:py-20 bg-[#08080B] border-b border-white/[0.06] relative overflow-hidden">
      {/* Subtle Crimson Radial Glow */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(196,21,28,0.06)_0%,transparent_65%)]" />

      <div className="max-w-4xl 2xl:max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
        <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#E11D26] font-bold mb-4">
          VERIFIED ARCHIVE REVIEWS
        </div>

        <div className="studio-card relative p-6 sm:p-10 2xl:p-12 rounded-2xl">
          <Quote className="w-8 h-8 text-[#C4151C]/35 mx-auto mb-4" />

          <div className="flex items-center justify-center gap-1 text-[#D4AF37] mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
          </div>

          <p key={current.id} className="font-editorial text-base sm:text-xl lg:text-2xl text-[#F5F3EE] leading-relaxed min-h-[84px] flex items-center justify-center animate-fadeIn">
            &ldquo;{current.quote}&rdquo;
          </p>

          <div className="mt-6 space-y-1">
            <div className="flex items-center justify-center gap-1.5 text-sm font-mono font-bold text-[#F5F3EE]">
              <span>{current.author}</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-zinc-500 font-normal">• {current.city}</span>
            </div>

            {onOpenProduct && (
              <button
                type="button"
                onClick={() => onOpenProduct(current.slug)}
                className="text-[11px] font-mono text-[#E11D26] hover:underline uppercase tracking-wider transition-colors"
              >
                Verified Purchase: {current.article} &rarr;
              </button>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mt-7">
            <button
              type="button"
              onClick={() => setActiveIndex(prev => (prev - 1 + testimonials.length) % testimonials.length)}
              className="p-2 rounded-full bg-[#141418] hover:bg-[#C4151C] text-zinc-300 hover:text-white border border-white/10 transition-colors"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {testimonials.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeIndex === idx ? 'w-7 bg-[#C4151C]' : 'w-2 bg-zinc-700 hover:bg-zinc-500'
                  }`}
                  aria-label={`Testimonial ${idx + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex(prev => (prev + 1) % testimonials.length)}
              className="p-2 rounded-full bg-[#141418] hover:bg-[#C4151C] text-zinc-300 hover:text-white border border-white/10 transition-colors"
              aria-label="Next testimonial"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
