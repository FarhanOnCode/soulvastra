import React, { useState } from 'react';
import { Mail, Check, Copy, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface NewsletterSectionProps {
  className?: string;
}

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({ className = '' }) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [error, setError] = useState('');

  const couponCode = 'SOUL10';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubscribed(true);
      try {
        localStorage.setItem('thesoulvastra_subscriber_email', email);
      } catch {}
    }, 600);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(couponCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <section className={`py-16 sm:py-24 bg-[#08080B] border-b border-white/[0.06] relative overflow-hidden ${className}`}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#C4151C]/12 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121216] border border-white/10 text-[10px] font-mono text-[#E11D26] uppercase tracking-widest font-bold mb-4">
          <Sparkles className="w-3 h-3 text-[#E11D26]" />
          <span>VIP ATELIER ACCESS</span>
        </div>

        <h2 className="font-editorial text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F3EE] mb-4">
          Unlock The Vault
        </h2>
        
        <p className="font-sans text-xs sm:text-sm lg:text-base text-zinc-400 max-w-xl mx-auto mb-8">
          Subscribe to receive secret midnight archive drops, priority allocation on 420 GSM hoodies, and <span className="text-white font-semibold">10% OFF</span> your first order.
        </p>

        {!isSubscribed ? (
          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-xl bg-[#111115] border border-white/15 focus-within:border-[#C4151C] transition-all duration-300 shadow-xl">
              <div className="flex-1 flex items-center px-3 gap-2">
                <Mail className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your email address..."
                  className="w-full bg-transparent border-none text-xs font-mono text-white placeholder-zinc-500 focus:outline-none py-2"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-sheen py-3 px-6 rounded-lg bg-gradient-to-r from-[#C4151C] to-[#9E0F14] hover:from-[#E11D26] hover:to-[#C4151C] text-white text-xs font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>AUTHENTICATING...</span>
                ) : (
                  <>
                    <span>GET 10% OFF</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {error && (
              <p className="text-[11px] font-mono text-[#E11D26] mt-2 text-left sm:text-center">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-4 text-[10px] font-mono text-zinc-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#C4151C]" />
                Zero Spam
              </span>
              <span>•</span>
              <span>Unsubscribe Anytime</span>
              <span>•</span>
              <span>Exclusive Member Pricing</span>
            </div>
          </form>
        ) : (
          <div className="studio-card max-w-md mx-auto p-6 rounded-2xl animate-fadeIn space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#C4151C]/20 border border-[#C4151C] flex items-center justify-center mx-auto text-[#E11D26]">
              <Check className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-editorial text-xl font-bold text-[#F5F3EE]">
                Welcome to The Vault
              </h3>
              <p className="font-mono text-xs text-zinc-400 mt-1">
                Use your exclusive voucher code at checkout to claim 10% off:
              </p>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-[#060608] border border-white/15">
              <div className="font-mono text-lg font-bold tracking-widest text-[#E11D26]">
                {couponCode}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1A1A1F] hover:bg-[#27272E] text-xs font-mono text-white transition-colors"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-zinc-400" />
                    <span>COPY CODE</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
