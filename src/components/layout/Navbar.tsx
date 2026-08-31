'use client';
import Link from 'next/link';
import { Search, ShoppingCart, Heart, User, Menu, X } from 'lucide-react';
import './Navbar.css';
import BrandLogo from '@/components/brand/BrandLogo';
import { useCartStore } from '@/store/cartStore';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { toggleCart, items } = useCartStore();
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();

  // If we are on the homepage, make the navbar transparent initially
  const isHomepage = pathname === '/';

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    // Run once on mount
    handler();
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
    setSearchOpen(false);
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <span>FREE SHIPPING ON ORDERS ABOVE ₹999</span>
        <span className="announcement-divider">·</span>
        <span>LIMITED DROPS. FORGED FOR THE FEW.</span>
      </div>

      <nav className={`navbar ${scrolled ? 'scrolled' : ''} ${isHomepage && !scrolled ? 'transparent' : ''}`}>
        <div className="navbar-inner container">

          {/* Left: Mobile Menu + Desktop Nav */}
          <div className="navbar-left">
            <button className="nav-icon-btn mobile-only" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={20} strokeWidth={1.5} />
            </button>
            <nav className="nav-links desktop-only">
              <Link href="/" className="nav-link">Home</Link>
              <Link href="/shop" className="nav-link">Shop</Link>
              <Link href="/collection/eclipse" className="nav-link">Collection</Link>
              <Link href="/about" className="nav-link">About</Link>
              <Link href="/lookbook" className="nav-link">Lookbook</Link>
              <Link href="/contact" className="nav-link">Contact</Link>
            </nav>
          </div>

          {/* Center: Logo */}
          <BrandLogo variant="nav" />

          {/* Right: Icons */}
          <div className="navbar-right">
            <button className="nav-icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search size={18} strokeWidth={1.5} />
            </button>
            <Link href="/wishlist" className="nav-icon-btn desktop-only" aria-label="Wishlist">
              <Heart size={18} strokeWidth={1.5} />
            </Link>
            <Link href="/account" className="nav-icon-btn desktop-only" aria-label="Account">
              <User size={18} strokeWidth={1.5} />
            </Link>
            <button className="nav-icon-btn cart-trigger" onClick={toggleCart} aria-label="Cart">
              <ShoppingCart size={18} strokeWidth={1.5} />
              {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
            </button>
          </div>
        </div>
      </nav>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="search-modal" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleSearch} className="search-form">
              <Search size={18} strokeWidth={1.5} className="search-icon" />
              <input
                type="text"
                placeholder="Search styles, collections, drops…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                autoFocus
                className="search-input"
              />
              <button type="button" className="search-close" onClick={() => setSearchOpen(false)}>
                <X size={18} strokeWidth={1.5} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileOpen ? 'open' : ''}`}>
        <div className="mobile-menu-header">
          <BrandLogo href={null} variant="nav" />
          <button className="nav-icon-btn" onClick={() => setMobileOpen(false)}>
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>
        <nav className="mobile-nav-links">
          <Link href="/" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link href="/shop" onClick={() => setMobileOpen(false)}>Shop</Link>
          <Link href="/collection/eclipse" onClick={() => setMobileOpen(false)}>Collection</Link>
          <Link href="/about" onClick={() => setMobileOpen(false)}>About</Link>
          <Link href="/lookbook" onClick={() => setMobileOpen(false)}>Lookbook</Link>
          <Link href="/contact" onClick={() => setMobileOpen(false)}>Contact</Link>
          <Link href="/account" onClick={() => setMobileOpen(false)}>Account</Link>
          <Link href="/wishlist" onClick={() => setMobileOpen(false)}>Wishlist</Link>
        </nav>
        <div className="mobile-menu-footer">
          <Link href="/account" className="btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setMobileOpen(false)}>
            Sign In
          </Link>
        </div>
      </div>
      {mobileOpen && <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />}
    </>
  );
}
