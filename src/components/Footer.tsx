import React, { useState } from 'react';
import { ArrowRight, Check, ShieldCheck, Instagram, Twitter, Youtube, ChevronDown, Truck } from 'lucide-react';
import { PolicyType } from './PolicyModals';
import { ProductCategory } from '../types';

interface FooterProps {
  onNavigate?: (path: string) => void;
  onOpenPolicy: (policy: PolicyType) => void;
  onOpenSizeGuide: () => void;
  onSelectCategory: (category: ProductCategory) => void;
  onNavigateTrack?: () => void;
  onNavigateStory: () => void;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenPolicy,
  onOpenSizeGuide,
  onSelectCategory,
  onNavigateTrack,
  onNavigateStory,
  onOpenAdmin
}) => {
  const [emailInput, setEmailInput] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [openCol, setOpenCol] = useState<string | null>('shop');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.includes('@')) {
      setIsSubscribed(true);
      setEmailInput('');
    }
  };

  const toggleCol = (key: string) => {
    setOpenCol(prev => prev === key ? null : key);
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string, fallback?: () => void) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (onNavigate) {
      onNavigate(path);
    } else if (fallback) {
      fallback();
    }
  };

  return (
    <footer className="relative z-20 bg-[#060608] border-t border-white/[0.08] text-zinc-400 pt-12 sm:pt-16 pb-10 select-none">
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-[#181818]">
          
          {/* Brand Column (Logo & Socials matching Bonkers Corner left footer widget) */}
          <div className="md:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center gap-2.5 focus:outline-none"
            >
              <svg viewBox="0 0 40 40" className="w-7 h-7">
                <circle cx="20" cy="20" r="18" fill="#111111" stroke="#2B2B2B" strokeWidth="1" />
                <path d="M12 11 L20 31 L28 11" fill="none" stroke="#C4151C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="16" y1="18" x2="24" y2="18" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className="font-editorial text-lg font-bold tracking-[0.2em] text-white">
                THE SOUL <span className="text-[#C4151C]">V</span>ASTRA
              </span>
            </a>

            <p className="text-xs font-sans text-gray-400 max-w-sm leading-relaxed">
              Discipline. Strength. Individuality. Heavyweight architectural streetwear milled in 280–420 GSM loopback French Terry. Designed in Mumbai.
            </p>

            {/* Social Media Row */}
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-[#111111] border border-[#242424] hover:border-[#C4151C] flex items-center justify-center text-gray-300 hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X Twitter"
                className="w-9 h-9 rounded-full bg-[#111111] border border-[#242424] hover:border-[#C4151C] flex items-center justify-center text-gray-300 hover:text-white transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-full bg-[#111111] border border-[#242424] hover:border-[#C4151C] flex items-center justify-center text-gray-300 hover:text-white transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* SHOP Column (Collapsible on mobile, crisp left-aligned links on all sizes) */}
          <div className="md:col-span-3 text-xs font-mono border-b md:border-b-0 border-[#161616] pb-3 md:pb-0">
            <button
              type="button"
              onClick={() => toggleCol('shop')}
              className="w-full flex items-center justify-between text-white uppercase font-bold tracking-widest text-[11px] mb-2 md:mb-3 md:cursor-default text-left"
            >
              <span>Shop Archive</span>
              <ChevronDown className={`w-4 h-4 md:hidden transition-transform ${openCol === 'shop' ? 'rotate-180' : ''}`} />
            </button>
            <ul className={`space-y-2.5 text-gray-400 text-left ${openCol === 'shop' ? 'block' : 'hidden md:block'}`}>
              <li>
                <a
                  href="/collections/new-arrivals"
                  onClick={(e) => handleLink(e, '/collections/new-arrivals', () => onSelectCategory('all'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  New Arrivals
                </a>
              </li>
              <li>
                <a
                  href="/collections/best-sellers"
                  onClick={(e) => handleLink(e, '/collections/best-sellers', () => onSelectCategory('all'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Best Sellers
                </a>
              </li>
              <li>
                <a
                  href="/collections/oversized-tees"
                  onClick={(e) => handleLink(e, '/collections/oversized-tees', () => onSelectCategory('oversized-tees'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Oversized Tees (280 GSM)
                </a>
              </li>
              <li>
                <a
                  href="/collections/hoodies"
                  onClick={(e) => handleLink(e, '/collections/hoodies', () => onSelectCategory('hoodies'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  420 GSM Hoodies
                </a>
              </li>
              <li>
                <a
                  href="/collections/graphic-tees"
                  onClick={(e) => handleLink(e, '/collections/graphic-tees', () => onSelectCategory('graphic-tees'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Graphic Tees
                </a>
              </li>
              <li>
                <a
                  href="/collections/sweatshirts"
                  onClick={(e) => handleLink(e, '/collections/sweatshirts', () => onSelectCategory('sweatshirts'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Acid Wash Sweats
                </a>
              </li>
              <li>
                <a
                  href="/collections/essentials"
                  onClick={(e) => handleLink(e, '/collections/essentials', () => onSelectCategory('essentials'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Street Essentials
                </a>
              </li>
            </ul>
          </div>

          {/* CUSTOMER CARE Column */}
          <div className="md:col-span-2 text-xs font-mono border-b md:border-b-0 border-[#161616] pb-3 md:pb-0">
            <button
              type="button"
              onClick={() => toggleCol('info')}
              className="w-full flex items-center justify-between text-white uppercase font-bold tracking-widest text-[11px] mb-2 md:mb-3 md:cursor-default text-left"
            >
              <span>Customer Care</span>
              <ChevronDown className={`w-4 h-4 md:hidden transition-transform ${openCol === 'info' ? 'rotate-180' : ''}`} />
            </button>
            <ul className={`space-y-2.5 text-gray-400 text-left ${openCol === 'info' ? 'block' : 'hidden md:block'}`}>
              <li>
                <a
                  href="/track"
                  onClick={(e) => handleLink(e, '/track', onNavigateTrack)}
                  className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors text-left"
                >
                  <Truck className="w-3.5 h-3.5 shrink-0" />
                  <span>Track Your Order</span>
                </a>
              </li>
              <li>
                <a
                  href="/size-guide"
                  onClick={(e) => handleLink(e, '/size-guide', onOpenSizeGuide)}
                  className="block text-left hover:text-white transition-colors"
                >
                  Size &amp; Fit Guide
                </a>
              </li>
              <li>
                <a
                  href="/returns"
                  onClick={(e) => handleLink(e, '/returns', () => onOpenPolicy('returns'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  7-Day Returns &amp; Exchanges
                </a>
              </li>
              <li>
                <a
                  href="/shipping"
                  onClick={(e) => handleLink(e, '/shipping', () => onOpenPolicy('shipping'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Shipping &amp; Delivery
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => handleLink(e, '/faq')}
                  className="block text-left hover:text-white transition-colors"
                >
                  Help &amp; FAQs
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLink(e, '/contact', () => onOpenPolicy('contact'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Contact Us
                </a>
              </li>
              <li>
                <a
                  href="/privacy-policy"
                  onClick={(e) => handleLink(e, '/privacy-policy', () => onOpenPolicy('privacy'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => handleLink(e, '/terms', () => onOpenPolicy('terms'))}
                  className="block text-left hover:text-white transition-colors"
                >
                  Terms &amp; Conditions
                </a>
              </li>
            </ul>
          </div>

          {/* NEWSLETTER Column ("We've Got You Covered") + Quick Vault Navigation */}
          <div className="md:col-span-3 space-y-4">
            <div className="space-y-2.5">
              <h4 className="text-white uppercase font-bold tracking-widest text-[11px] font-mono">
                We&apos;ve Got You Covered
              </h4>
              <p className="text-xs font-sans text-gray-400 leading-relaxed">
                Sign up for VIP archive drop alerts and unlock <strong className="text-white">10% OFF</strong> your first order.
              </p>

              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex">
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-[#111111] border border-[#2B2B2B] rounded-l-lg px-3 py-2.5 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-[#C4151C]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[#C4151C] hover:bg-[#D91B22] text-white rounded-r-lg flex items-center justify-center transition-colors"
                    aria-label="Subscribe"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {isSubscribed && (
                  <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5 pt-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Unlocked! Use code <strong>SOUL10</strong> at checkout.</span>
                  </div>
                )}
              </form>
            </div>

            <div className="pt-2 border-t border-white/[0.06] flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-mono text-zinc-400">
              <a
                href="/account"
                onClick={(e) => handleLink(e, '/account')}
                className="hover:text-white transition-colors"
              >
                Account Vault
              </a>
              <a
                href="/wishlist"
                onClick={(e) => handleLink(e, '/wishlist')}
                className="hover:text-white transition-colors"
              >
                Saved Wishlist
              </a>
              <a
                href="/cart"
                onClick={(e) => handleLink(e, '/cart')}
                className="hover:text-white transition-colors"
              >
                Shopping Bag
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright, Payment Methods & Editorial / Owner Links */}
        <div className="pt-8 lg:pr-16 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] font-mono text-gray-500">
          <div>
            &copy; {new Date().getFullYear()} THE SOUL VASTRA • GSTIN 27AABCT1234Z1Z5 • Made in India
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {['UPI', 'RAZORPAY', 'VISA', 'MASTERCARD', 'RUPAY', 'COD'].map(pm => (
              <span key={pm} className="px-2 py-0.5 bg-[#101010] border border-[#222222] rounded text-[9px] text-gray-400 font-bold">
                {pm}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="/about"
              onClick={(e) => handleLink(e, '/about', onNavigateStory)}
              className="hover:text-white transition-colors"
            >
              About Us
            </a>
            <span>•</span>
            <a
              href="/lookbook"
              onClick={(e) => handleLink(e, '/lookbook')}
              className="hover:text-white transition-colors"
            >
              Lookbook
            </a>
            <span>•</span>
            <a
              href="/rail"
              onClick={(e) => handleLink(e, '/rail')}
              className="hover:text-white transition-colors"
            >
              3D Rail
            </a>
            <span>•</span>
            <a
              href="/search"
              onClick={(e) => handleLink(e, '/search')}
              className="hover:text-white transition-colors"
            >
              Search
            </a>
            <span>•</span>
            <a
              href="/admin"
              onClick={(e) => handleLink(e, '/admin', onOpenAdmin)}
              className="hover:text-white transition-colors inline-flex items-center gap-1 focus:outline-none"
            >
              <ShieldCheck className="w-3 h-3 text-[#C4151C]" />
              <span>Owner Portal</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
