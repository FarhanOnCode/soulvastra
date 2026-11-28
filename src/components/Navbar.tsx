import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  ArrowRight,
  Sparkles,
  Heart,
  Truck,
  ChevronDown,
  ChevronRight,
  Flame,
  Shield,
  Compass,
  Ruler,
  RefreshCw,
  HelpCircle,
  Mail
} from 'lucide-react';
import { ProductCategory, CustomerUser } from '../types';

interface NavbarProps {
  currentPath?: string;
  cartCount: number;
  wishlistCount?: number;
  brandSubtext?: string;
  currentUser?: CustomerUser | null;
  onNavigate?: (path: string) => void;
  onOpenCart: () => void;
  onOpenWishlist?: () => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
  onSelectCategory: (category: ProductCategory) => void;
  currentCategory: ProductCategory;
  onOpenSearch: () => void;
  onNavigateHome: () => void;
  onNavigateCollections?: (category?: string) => void;
  onNavigateTrack?: () => void;
  onNavigateStory: () => void;
  onNavigateContact: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath = '/',
  cartCount,
  wishlistCount = 0,
  currentUser,
  onNavigate,
  onOpenCart,
  onOpenWishlist,
  onOpenAccount,
  onOpenAdmin,
  onSelectCategory,
  currentCategory,
  onOpenSearch,
  onNavigateHome,
  onNavigateCollections,
  onNavigateTrack,
  onNavigateStory,
  onNavigateContact
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'women' | 'men' | 'capsules'>('men');
  const [cartPulse, setCartPulse] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const megaMenuTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (cartCount > 0) {
      setCartPulse(true);
      const timer = setTimeout(() => setCartPulse(false), 800);
      return () => clearTimeout(timer);
    }
  }, [cartCount]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMenuEnter = (menuId: string) => {
    if (megaMenuTimeoutRef.current) window.clearTimeout(megaMenuTimeoutRef.current);
    setActiveMegaMenu(menuId);
  };

  const handleMenuLeave = () => {
    megaMenuTimeoutRef.current = window.setTimeout(() => {
      setActiveMegaMenu(null);
    }, 150);
  };

  const goPath = (path: string) => {
    setActiveMegaMenu(null);
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(path);
    } else if (path === '/') {
      onNavigateHome();
    } else if (path === '/track' && onNavigateTrack) {
      onNavigateTrack();
    } else if (path.startsWith('/collections/') && onNavigateCollections) {
      onNavigateCollections(path.split('/collections/')[1]);
    }
  };

  const goCollection = (slug: ProductCategory) => {
    setActiveMegaMenu(null);
    setMobileMenuOpen(false);
    if (onNavigateCollections) {
      onNavigateCollections(slug);
    } else {
      onSelectCategory(slug);
    }
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    goPath(path);
  };

  const announcementItems = [
    'ARCHIVE DROP 2026 LIVE — LIMITED BATCHES',
    'EXTRA 10% OFF USE CODE: SOUL10 (MIN CART ₹1,999)',
    'GET EXTRA 5% OFF ON ALL PREPAID ORDERS (UPI / CARDS)',
    'FREE EXPRESS AIR SHIPPING ACROSS INDIA',
    '280–420 GSM COMBED FRENCH TERRY'
  ];

  const isTrackActive = currentPath.startsWith('/track');
  const isAccountActive = currentPath.startsWith('/account');
  const isExploreActive = ['/lookbook', '/rail', '/about', '/size-guide', '/shipping', '/returns', '/contact', '/faq'].some((p) =>
    currentPath.startsWith(p)
  );

  return (
    <>
      {/* TOP INFINITE MARQUEE ANNOUNCEMENT BAR */}
      <div className="relative z-50 w-full bg-[#0D0D0D] border-b border-[#1E1E1E] py-2 overflow-hidden select-none">
        <div className="animate-announcement-marquee flex items-center text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-gray-300">
          {[...announcementItems, ...announcementItems].map((text, idx) => (
            <div key={idx} className="flex items-center gap-6 px-6 whitespace-nowrap">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C4151C]" />
                <span>{text}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* MAIN STICKY HEADER */}
      <header
        className={`sticky top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#050505]/95 backdrop-blur-xl border-b border-[#1E1E1E] shadow-2xl'
            : 'bg-[#050505]/90 backdrop-blur-md border-b border-[#181818]'
        }`}
      >
        {/* DESKTOP HEADER: BALANCED FLEX WINGS LEFT | STRICTLY CENTERED LOGO | SEARCH & UTILITY RIGHT */}
        <div className="hidden lg:flex items-center justify-between gap-4 h-16 max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-5 lg:px-8 2xl:px-10">
          
          {/* LEFT WING: PRIMARY NAVIGATION */}
          <nav aria-label="Main Navigation" className="flex-1 flex items-center gap-4 xl:gap-6 2xl:gap-7 text-[11px] font-mono tracking-wider uppercase text-zinc-300 whitespace-nowrap">
            <a
              href="/collections/new-arrivals"
              onClick={(e) => handleLink(e, '/collections/new-arrivals')}
              className={`nav-link-underline hover:text-white transition-colors py-2 text-[#E11D26] font-bold ${
                currentPath === '/collections/new-arrivals' ? 'is-active' : ''
              }`}
            >
              New In
            </a>

            {/* WOMEN MEGA-MENU */}
            <div
              className="py-2"
              onMouseEnter={() => handleMenuEnter('women')}
              onMouseLeave={handleMenuLeave}
            >
              <a
                href="/collections/womens"
                onClick={(e) => handleLink(e, '/collections/womens')}
                className={`nav-link-underline hover:text-white transition-colors flex items-center gap-1 py-1 ${
                  currentPath === '/collections/womens' ? 'is-active text-white font-bold' : ''
                }`}
              >
                <span>Women</span>
                <ChevronDown className="w-3 h-3 text-zinc-500 transition-transform duration-200" />
              </a>

              {activeMegaMenu === 'women' && (
                <div className="absolute left-0 right-0 top-full bg-[#09090C]/98 backdrop-blur-2xl border-y border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9)] z-50 animate-fadeIn">
                  <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
                    <div className="col-span-3 space-y-3">
                      <div className="text-[10px] font-mono font-bold text-[#E11D26] tracking-widest">WOMEN APPAREL</div>
                      <ul className="space-y-2.5 text-xs font-mono text-zinc-300">
                        <li><a href="/collections/oversized-tees" onClick={(e) => handleLink(e, '/collections/oversized-tees')} className="hover:text-white hover:translate-x-1 transition-all inline-block">Oversized Boxy Tees</a></li>
                        <li><a href="/collections/graphic-tees" onClick={(e) => handleLink(e, '/collections/graphic-tees')} className="hover:text-white hover:translate-x-1 transition-all inline-block">Graphic Backprint Tees</a></li>
                        <li><a href="/collections/essentials" onClick={(e) => handleLink(e, '/collections/essentials')} className="hover:text-white hover:translate-x-1 transition-all inline-block">Street Tanks &amp; Crops</a></li>
                        <li><a href="/collections/womens" onClick={(e) => handleLink(e, '/collections/womens')} className="hover:text-white hover:translate-x-1 transition-all inline-block font-bold text-white">All Women&apos;s Drops</a></li>
                      </ul>
                    </div>
                    <div className="col-span-3 space-y-3">
                      <div className="text-[10px] font-mono font-bold text-[#E11D26] tracking-widest">HEAVYWEIGHT LAYERS</div>
                      <ul className="space-y-2.5 text-xs font-mono text-zinc-300">
                        <li><a href="/collections/hoodies" onClick={(e) => handleLink(e, '/collections/hoodies')} className="hover:text-white hover:translate-x-1 transition-all inline-block">420 GSM Loopback Hoodies</a></li>
                        <li><a href="/collections/sweatshirts" onClick={(e) => handleLink(e, '/collections/sweatshirts')} className="hover:text-white hover:translate-x-1 transition-all inline-block">Acid Wash Crewnecks</a></li>
                        <li><a href="/size-guide" onClick={(e) => handleLink(e, '/size-guide')} className="hover:text-white hover:translate-x-1 transition-all inline-block text-emerald-400">Size &amp; Fit Calculator</a></li>
                      </ul>
                    </div>
                    <div className="col-span-6 grid grid-cols-2 gap-4">
                      <a href="/collections/oversized-tees" onClick={(e) => handleLink(e, '/collections/oversized-tees')} className="group relative h-44 rounded-lg overflow-hidden border border-white/10 hover:border-[#C4151C]/60 block transition-colors">
                        <img src="/uploads/tsv_Black_T-Shirt_with_Veni_Vidi_Vici_Print_1792918624327_cabc38ab.png" alt="Women Oversized" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex items-end p-4">
                          <span className="font-mono text-xs font-bold text-white group-hover:text-[#E11D26] transition-colors">280 GSM Boyfriend Fits &rarr;</span>
                        </div>
                      </a>
                      <a href="/collections/hoodies" onClick={(e) => handleLink(e, '/collections/hoodies')} className="group relative h-44 rounded-lg overflow-hidden border border-white/10 hover:border-[#C4151C]/60 block transition-colors">
                        <img src="https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop" alt="Archive Drop" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex items-end p-4">
                          <span className="font-mono text-xs font-bold text-white group-hover:text-[#E11D26] transition-colors">Heavy Winter Hoodies &rarr;</span>
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* MEN MEGA-MENU */}
            <div
              className="py-2"
              onMouseEnter={() => handleMenuEnter('men')}
              onMouseLeave={handleMenuLeave}
            >
              <a
                href="/collections/mens"
                onClick={(e) => handleLink(e, '/collections/mens')}
                className={`nav-link-underline hover:text-white transition-colors flex items-center gap-1 py-1 ${
                  currentPath === '/collections/mens' ? 'is-active text-white font-bold' : ''
                }`}
              >
                <span>Men</span>
                <ChevronDown className="w-3 h-3 text-zinc-500 transition-transform duration-200" />
              </a>

              {activeMegaMenu === 'men' && (
                <div className="absolute left-0 right-0 top-full bg-[#09090C]/98 backdrop-blur-2xl border-y border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9)] z-50 animate-fadeIn">
                  <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
                    <div className="col-span-3 space-y-3">
                      <div className="text-[10px] font-mono font-bold text-[#E11D26] tracking-widest">MEN TOPWEAR</div>
                      <ul className="space-y-2.5 text-xs font-mono text-zinc-300">
                        <li><a href="/collections/oversized-tees" onClick={(e) => handleLink(e, '/collections/oversized-tees')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2">Oversized Tees <span className="text-[9px] px-1.5 py-0.5 bg-[#C4151C] text-white rounded">280 GSM</span></a></li>
                        <li><a href="/collections/graphic-tees" onClick={(e) => handleLink(e, '/collections/graphic-tees')} className="hover:text-white hover:translate-x-1 transition-all inline-block">Graphic Street Tees</a></li>
                        <li><a href="/collections/essentials" onClick={(e) => handleLink(e, '/collections/essentials')} className="hover:text-white hover:translate-x-1 transition-all inline-block">Distressed Tanks</a></li>
                        <li><a href="/collections/mens" onClick={(e) => handleLink(e, '/collections/mens')} className="hover:text-white hover:translate-x-1 transition-all inline-block font-bold text-white">All Men&apos;s Apparel</a></li>
                      </ul>
                    </div>
                    <div className="col-span-3 space-y-3">
                      <div className="text-[10px] font-mono font-bold text-[#E11D26] tracking-widest">FLEECE &amp; HOODIES</div>
                      <ul className="space-y-2.5 text-xs font-mono text-zinc-300">
                        <li><a href="/collections/hoodies" onClick={(e) => handleLink(e, '/collections/hoodies')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2">Shadow Cloak Hoodies <span className="text-[9px] px-1.5 py-0.5 bg-white/10 text-white rounded">420 GSM</span></a></li>
                        <li><a href="/collections/sweatshirts" onClick={(e) => handleLink(e, '/collections/sweatshirts')} className="hover:text-white hover:translate-x-1 transition-all inline-block">Acid Wash Sweats</a></li>
                        <li><a href="/collections/best-sellers" onClick={(e) => handleLink(e, '/collections/best-sellers')} className="hover:text-white hover:translate-x-1 transition-all inline-block">Best Sellers</a></li>
                      </ul>
                    </div>
                    <div className="col-span-6 grid grid-cols-2 gap-4">
                      <a href="/collections/graphic-tees" onClick={(e) => handleLink(e, '/collections/graphic-tees')} className="group relative h-44 rounded-lg overflow-hidden border border-white/10 hover:border-[#C4151C]/60 block transition-colors">
                        <img src="/uploads/tsv_car_1795362404999_ca332a21.jpg" alt="Tokyo Drift Capsule" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex items-end p-4">
                          <span className="font-mono text-xs font-bold text-white group-hover:text-[#E11D26] transition-colors">Tokyo Drift Graphic Drop &rarr;</span>
                        </div>
                      </a>
                      <a href="/collections/sweatshirts" onClick={(e) => handleLink(e, '/collections/sweatshirts')} className="group relative h-44 rounded-lg overflow-hidden border border-white/10 hover:border-[#C4151C]/60 block transition-colors">
                        <img src="/uploads/tsv_gun_1795362400723_03b7e728.jpeg" alt="Cyber Ronin" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex items-end p-4">
                          <span className="font-mono text-xs font-bold text-white group-hover:text-[#E11D26] transition-colors">Utility Streetwear Archive &rarr;</span>
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <a
              href="/collections/oversized-tees"
              onClick={(e) => handleLink(e, '/collections/oversized-tees')}
              className={`nav-link-underline hover:text-white transition-colors py-2 ${
                currentPath === '/collections/oversized-tees' || currentCategory === 'oversized-tees' ? 'is-active text-white font-bold' : ''
              }`}
            >
              Oversized
            </a>

            <a
              href="/collections/hoodies"
              onClick={(e) => handleLink(e, '/collections/hoodies')}
              className={`nav-link-underline hover:text-white transition-colors py-2 ${
                currentPath === '/collections/hoodies' || currentCategory === 'hoodies' ? 'is-active text-white font-bold' : ''
              }`}
            >
              Hoodies
            </a>

            {/* EXPLORE / DEDICATED PAGES MEGA-MENU */}
            <div
              className="py-2"
              onMouseEnter={() => handleMenuEnter('explore')}
              onMouseLeave={handleMenuLeave}
            >
              <a
                href="/lookbook"
                onClick={(e) => handleLink(e, '/lookbook')}
                className={`nav-link-underline hover:text-white transition-colors py-1 flex items-center gap-1 ${
                  isExploreActive ? 'is-active text-white font-bold' : ''
                }`}
              >
                <Sparkles className="w-3 h-3 text-[#C4151C]" />
                <span>Explore</span>
                <ChevronDown className="w-3 h-3 text-zinc-500" />
              </a>

              {activeMegaMenu === 'explore' && (
                <div className="absolute left-0 right-0 top-full bg-[#09090C]/98 backdrop-blur-2xl border-y border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9)] z-50 animate-fadeIn">
                  <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
                    <div className="col-span-4 space-y-3">
                      <div className="text-[10px] font-mono font-bold text-[#E11D26] tracking-widest">EDITORIAL &amp; EXPERIENCE</div>
                      <ul className="space-y-2.5 text-xs font-mono text-zinc-300">
                        <li><a href="/lookbook" onClick={(e) => handleLink(e, '/lookbook')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Compass className="w-3.5 h-3.5 text-[#E11D26]" /> <span>2026 Archive Lookbook</span></a></li>
                        <li><a href="/rail" onClick={(e) => handleLink(e, '/rail')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-[#E11D26]" /> <span>3D Atelier Hanging Rail</span></a></li>
                        <li><a href="/about" onClick={(e) => handleLink(e, '/about')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Flame className="w-3.5 h-3.5 text-[#E11D26]" /> <span>About Us &amp; Craftsmanship</span></a></li>
                        <li><a href="/search" onClick={(e) => handleLink(e, '/search')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Search className="w-3.5 h-3.5 text-[#E11D26]" /> <span>Full Catalog Search</span></a></li>
                      </ul>
                    </div>

                    <div className="col-span-4 space-y-3">
                      <div className="text-[10px] font-mono font-bold text-[#E11D26] tracking-widest">CONCIERGE &amp; FIT CARE</div>
                      <ul className="space-y-2.5 text-xs font-mono text-zinc-300">
                        <li><a href="/size-guide" onClick={(e) => handleLink(e, '/size-guide')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Ruler className="w-3.5 h-3.5 text-[#D4AF37]" /> <span>Size Matrix &amp; Fit Calculator</span></a></li>
                        <li><a href="/track" onClick={(e) => handleLink(e, '/track')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-emerald-400" /> <span>Live Order Radar (/track)</span></a></li>
                        <li><a href="/shipping" onClick={(e) => handleLink(e, '/shipping')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-zinc-400" /> <span>Shipping &amp; PIN Check</span></a></li>
                        <li><a href="/returns" onClick={(e) => handleLink(e, '/returns')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><RefreshCw className="w-3.5 h-3.5 text-zinc-400" /> <span>7-Day Returns &amp; Exchanges</span></a></li>
                      </ul>
                    </div>

                    <div className="col-span-4 space-y-3">
                      <div className="text-[10px] font-mono font-bold text-[#E11D26] tracking-widest">SUPPORT &amp; ACCOUNT</div>
                      <ul className="space-y-2.5 text-xs font-mono text-zinc-300">
                        <li><a href="/faq" onClick={(e) => handleLink(e, '/faq')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><HelpCircle className="w-3.5 h-3.5 text-[#E11D26]" /> <span>Help &amp; FAQs</span></a></li>
                        <li><a href="/contact" onClick={(e) => handleLink(e, '/contact')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-[#E11D26]" /> <span>Contact Mumbai Studio</span></a></li>
                        <li><a href="/account" onClick={(e) => handleLink(e, '/account')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><User className="w-3.5 h-3.5 text-zinc-400" /> <span>Member Account Vault</span></a></li>
                        <li><a href="/wishlist" onClick={(e) => handleLink(e, '/wishlist')} className="hover:text-white hover:translate-x-1 transition-all inline-flex items-center gap-2"><Heart className="w-3.5 h-3.5 text-[#E11D26]" /> <span>Saved Wishlist Page</span></a></li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* CENTER: SIGNATURE BRAND WORDMARK */}
          <div className="shrink-0 flex justify-center">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="group flex items-center gap-2 focus:outline-none whitespace-nowrap"
            >
              <svg viewBox="0 0 40 40" className="w-7 h-7 transition-transform group-hover:scale-110 group-hover:rotate-3 duration-300 flex-shrink-0">
                <circle cx="20" cy="20" r="18" fill="#111114" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                <path d="M12 11 L20 31 L28 11" fill="none" stroke="#C4151C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="16" y1="18" x2="24" y2="18" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className="font-editorial text-base xl:text-lg 2xl:text-xl font-bold tracking-[0.18em] text-[#F5F3EE]">
                THE SOUL <span className="text-[#E11D26]">V</span>ASTRA
              </span>
            </a>
          </div>

          {/* RIGHT WING: INLINE SEARCH PILL + TRACK + ACCOUNT + WISHLIST + CART */}
          <div className="flex-1 flex items-center justify-end gap-2 xl:gap-3 2xl:gap-4 whitespace-nowrap">
            {/* Inline Pill Search Bar */}
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-36 xl:w-48 2xl:w-56 px-3.5 py-1.5 bg-[#111115] hover:bg-[#18181D] border border-white/10 hover:border-[#C4151C]/50 rounded-full flex items-center justify-between text-xs font-mono text-zinc-400 hover:text-zinc-200 transition-all focus:outline-none"
            >
              <span>Search...</span>
              <Search className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {/* Track Parcel */}
            <a
              href="/track"
              onClick={(e) => handleLink(e, '/track')}
              className={`p-2 rounded-full transition-colors focus:outline-none ${
                isTrackActive
                  ? 'text-emerald-400 bg-white/[0.06]'
                  : 'text-zinc-300 hover:text-white hover:bg-white/[0.06]'
              }`}
              title="Track Order"
            >
              <Truck className="w-4 h-4" />
            </a>

            {/* Account Vault */}
            <a
              href="/account"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                if (onNavigate) onNavigate('/account');
                else onOpenAccount();
              }}
              className={`flex items-center gap-1.5 p-2 rounded-full transition-colors focus:outline-none ${
                currentUser || isAccountActive
                  ? 'text-[#E11D26] bg-white/[0.06]'
                  : 'text-zinc-300 hover:text-white hover:bg-white/[0.06]'
              }`}
              title={currentUser ? currentUser.name : 'Account Vault'}
            >
              <User className="w-4 h-4" />
            </a>

            {/* Wishlist Heart */}
            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                className="relative p-2 text-zinc-300 hover:text-[#E11D26] hover:bg-white/[0.06] rounded-full transition-colors focus:outline-none"
                title="Saved Wishlist"
              >
                <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'text-[#E11D26] fill-current' : ''}`} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#C4151C] text-white text-[9px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center shadow">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {/* Cart Bag */}
            <button
              id="navbar-cart-btn"
              type="button"
              onClick={onOpenCart}
              aria-label="Shopping Bag"
              className={`relative flex items-center gap-1.5 px-3 py-1.5 bg-[#121216] hover:bg-[#C4151C] border rounded-full transition-all duration-300 focus:outline-none ${
                cartPulse
                  ? 'border-[#C4151C] ring-2 ring-[#C4151C] shadow-[0_0_20px_rgba(196,21,28,0.6)] scale-105'
                  : 'border-white/15 hover:border-[#C4151C]'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-white" />
              <span className="text-[11px] font-mono font-bold text-white">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* MOBILE & TABLET HEADER */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between px-3.5 py-2.5">
            {/* Left Controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-1 text-gray-200 hover:text-white focus:outline-none"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <a
                href="/wishlist"
                onClick={(e) => handleLink(e, '/wishlist')}
                className="relative p-1.5 text-gray-300 hover:text-[#C4151C] focus:outline-none"
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'text-[#C4151C] fill-current' : ''}`} />
                {wishlistCount > 0 && (
                  <span className="absolute top-0 right-0 bg-[#C4151C] text-white text-[8px] font-mono font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </a>
            </div>

            {/* Center Compact Logo */}
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="flex items-center gap-1.5 whitespace-nowrap focus:outline-none"
            >
              <svg viewBox="0 0 40 40" className="w-6 h-6 flex-shrink-0">
                <circle cx="20" cy="20" r="18" fill="#111111" stroke="#2B2B2B" strokeWidth="1" />
                <path d="M12 11 L20 31 L28 11" fill="none" stroke="#C4151C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="16" y1="18" x2="24" y2="18" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className="font-editorial text-sm sm:text-base font-bold tracking-[0.14em] text-white">
                THE SOUL <span className="text-[#C4151C]">V</span>ASTRA
              </span>
            </a>

            {/* Right Controls */}
            <div className="flex items-center gap-1">
              <a
                href="/account"
                onClick={(e) => handleLink(e, '/account')}
                className="p-2 text-gray-300 hover:text-white focus:outline-none"
                aria-label="Account"
              >
                <User className={`w-4 h-4 ${currentUser || isAccountActive ? 'text-[#C4151C]' : ''}`} />
              </a>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Shopping Bag"
                className="relative p-2 -mr-1 text-white focus:outline-none"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0 bg-[#C4151C] text-white text-[9px] font-mono font-bold min-w-[16px] h-4 rounded-full flex items-center justify-center px-1">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Row 2: Full-Width Mobile Search Bar Pill */}
          <div className="px-3.5 pb-2.5">
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full px-3.5 py-2 rounded-lg bg-[#121212] border border-[#242424] flex items-center justify-between text-xs font-mono text-gray-400"
            >
              <span>Search The Soul Vastra...</span>
              <Search className="w-3.5 h-3.5 text-gray-400" />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE TABBED NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#070707] flex flex-col lg:hidden animate-fadeIn">
          {/* Top Drawer Bar */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#1E1E1E] bg-[#0B0B0B]">
            <div className="flex items-center gap-4 text-xs font-mono text-gray-300">
              <button
                type="button"
                onClick={() => goPath('/account')}
                className="flex items-center gap-1.5 text-white font-bold"
              >
                <User className="w-4 h-4 text-[#C4151C]" />
                <span>{currentUser ? currentUser.name : 'Login / Vault'}</span>
              </button>
              <button
                type="button"
                onClick={() => goPath('/wishlist')}
                className="flex items-center gap-1"
              >
                <Heart className="w-4 h-4 text-[#C4151C]" />
                <span>({wishlistCount})</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 3-Tab Category Switcher (Women | Men | Capsules) */}
          <div className="grid grid-cols-3 border-b border-[#1E1E1E] bg-[#0A0A0A] text-xs font-mono font-bold uppercase tracking-wider">
            {(['women', 'men', 'capsules'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMobileTab(tab)}
                className={`py-3.5 transition-colors border-b-2 ${
                  mobileTab === tab
                    ? 'border-[#C4151C] text-white bg-[#121212]'
                    : 'border-transparent text-gray-400'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Scrollable Tab Menu Links */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 font-mono text-xs">
            {mobileTab === 'men' && (
              <>
                <button onClick={() => goCollection('new-arrivals')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-white font-bold text-left">
                  <span>Men&apos;s New Arrivals</span>
                  <span className="text-[9px] px-2 py-0.5 bg-[#C4151C] rounded">NEW</span>
                </button>
                <button onClick={() => goCollection('oversized-tees')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Oversized T-Shirts (280 GSM)</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goCollection('hoodies')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Heavyweight Hoodies (420 GSM)</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goCollection('graphic-tees')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Graphic Street Tees</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goCollection('sweatshirts')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Acid Wash Sweatshirts</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goCollection('essentials')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Street Essentials &amp; Tanks</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
              </>
            )}

            {mobileTab === 'women' && (
              <>
                <button onClick={() => goCollection('womens')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-white font-bold text-left">
                  <span>Women&apos;s Archive Drop</span>
                  <span className="text-[9px] px-2 py-0.5 bg-[#C4151C] rounded">NEW</span>
                </button>
                <button onClick={() => goCollection('oversized-tees')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Boyfriend Oversized Tees</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goCollection('hoodies')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>420 GSM Heavy Pullovers</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goCollection('graphic-tees')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Graphic Backprint Fits</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goCollection('sweatshirts')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Acid Wash Crewnecks</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
              </>
            )}

            {mobileTab === 'capsules' && (
              <>
                <button onClick={() => goPath('/lookbook')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-white font-bold text-left">
                  <span>2026 Lookbook &amp; Archive</span>
                  <Flame className="w-4 h-4 text-[#C4151C]" />
                </button>
                <button onClick={() => goPath('/products/veni-vidi-vici-oversized-tee')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Veni Vidi Vici Signature</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goPath('/products/ronin-oversized-heavyweight-tee')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Cyber Samurai Drop</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
                <button onClick={() => goPath('/products/tokyo-drift-oversized-tee')} className="w-full flex items-center justify-between py-3 px-2 border-b border-[#161616] text-gray-200 text-left">
                  <span>Tokyo Drift Motorsport</span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
              </>
            )}

            {/* Utility Links to Dedicated Pages */}
            <div className="pt-4 space-y-2">
              <button
                onClick={() => goPath('/rail')}
                className="w-full flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#121212] border border-[#222] text-white"
              >
                <span className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#C4151C]" /> 3D Atelier Hanging Rail</span>
                <ArrowRight className="w-4 h-4 text-gray-400" />
              </button>

              <button
                onClick={() => goPath('/track')}
                className="w-full flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#121212] border border-[#222] text-emerald-400"
              >
                <span className="flex items-center gap-2"><Truck className="w-4 h-4" /> Track Your Parcel</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button onClick={() => goPath('/lookbook')} className="w-full flex items-center justify-between py-2 px-2 text-gray-300 hover:text-white">
                <span>2026 Editorial Lookbook</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button onClick={() => goPath('/size-guide')} className="w-full flex items-center justify-between py-2 px-2 text-gray-300 hover:text-white">
                <span>Size Matrix &amp; Calculator</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (onNavigate) goPath('/about');
                  else { setMobileMenuOpen(false); onNavigateStory(); }
                }}
                className="w-full flex items-center justify-between py-2 px-2 text-gray-400 hover:text-white"
              >
                <span>About Us &amp; Philosophy</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button onClick={() => goPath('/shipping')} className="w-full flex items-center justify-between py-2 px-2 text-gray-400 hover:text-white">
                <span>Shipping &amp; Delivery SLAs</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button onClick={() => goPath('/returns')} className="w-full flex items-center justify-between py-2 px-2 text-gray-400 hover:text-white">
                <span>7-Day Returns &amp; Exchanges</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button onClick={() => goPath('/faq')} className="w-full flex items-center justify-between py-2 px-2 text-gray-400 hover:text-white">
                <span>Help &amp; FAQs</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (onNavigate) goPath('/contact');
                  else { setMobileMenuOpen(false); onNavigateContact(); }
                }}
                className="w-full flex items-center justify-between py-2 px-2 text-gray-400 hover:text-white"
              >
                <span>Contact Concierge</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 border-t border-[#1E1E1E] bg-[#0B0B0B] flex items-center justify-between text-[11px] font-mono text-gray-500">
            <span>FREE AIR DELIVERY &gt; ₹1,999</span>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="flex items-center gap-1 hover:text-white"
            >
              <Shield className="w-3 h-3 text-[#C4151C]" />
              <span>Owner</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
