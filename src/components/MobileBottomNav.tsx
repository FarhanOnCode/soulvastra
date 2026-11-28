import React from 'react';
import { Home, Layers, Search, Heart, ShoppingBag } from 'lucide-react';

interface MobileBottomNavProps {
  currentPath: string;
  cartCount: number;
  wishlistCount: number;
  onNavigateHome: () => void;
  onNavigateCollections: () => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentPath,
  cartCount,
  wishlistCount,
  onNavigateHome,
  onNavigateCollections,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart
}) => {
  // If user is currently on a product detail page, let the PDP sticky Add-to-Bag take precedence or stay elevated
  const isProductDetailPage = currentPath.startsWith('/products/');

  if (isProductDetailPage) {
    return null;
  }

  const isHome = currentPath === '/';
  const isCollections = currentPath.startsWith('/collections');
  const isWishlist = currentPath.startsWith('/wishlist');
  const isCart = currentPath.startsWith('/cart') || currentPath.startsWith('/checkout');

  return (
    <nav 
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#080808]/95 backdrop-blur-xl border-t border-[#1E1E1E] py-2 px-2 flex items-center justify-around shadow-[0_-10px_25px_rgba(0,0,0,0.8)]"
    >
      {/* 1. Home */}
      <button
        onClick={onNavigateHome}
        className={`flex flex-col items-center justify-center p-1.5 min-w-[56px] transition-colors focus:outline-none ${
          isHome ? 'text-white font-bold' : 'text-gray-400 hover:text-white'
        }`}
      >
        <Home className={`w-5 h-5 ${isHome ? 'text-[#C4151C]' : ''}`} />
        <span className="text-[9px] font-mono tracking-wider uppercase mt-1">
          Home
        </span>
      </button>

      {/* 2. Collections / Shop */}
      <button
        onClick={onNavigateCollections}
        className={`flex flex-col items-center justify-center p-1.5 min-w-[56px] transition-colors focus:outline-none ${
          isCollections ? 'text-white font-bold' : 'text-gray-400 hover:text-white'
        }`}
      >
        <Layers className={`w-5 h-5 ${isCollections ? 'text-[#C4151C]' : ''}`} />
        <span className="text-[9px] font-mono tracking-wider uppercase mt-1">
          Shop
        </span>
      </button>

      {/* 3. Search */}
      <button
        onClick={onOpenSearch}
        className="flex flex-col items-center justify-center p-1.5 min-w-[56px] text-gray-400 hover:text-white transition-colors focus:outline-none"
      >
        <Search className="w-5 h-5" />
        <span className="text-[9px] font-mono tracking-wider uppercase mt-1">
          Search
        </span>
      </button>

      {/* 4. Wishlist */}
      <button
        onClick={onOpenWishlist}
        className={`relative flex flex-col items-center justify-center p-1.5 min-w-[56px] transition-colors focus:outline-none ${
          isWishlist ? 'text-white font-bold' : 'text-gray-400 hover:text-[#C4151C]'
        }`}
      >
        <div className="relative">
          <Heart className={`w-5 h-5 ${wishlistCount > 0 || isWishlist ? 'text-[#C4151C] fill-current' : ''}`} />
          {wishlistCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-[#C4151C] text-white text-[9px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md">
              {wishlistCount}
            </span>
          )}
        </div>
        <span className="text-[9px] font-mono tracking-wider uppercase mt-1">
          Saved
        </span>
      </button>

      {/* 5. Cart / Bag */}
      <button
        onClick={onOpenCart}
        className={`relative flex flex-col items-center justify-center p-1.5 min-w-[56px] transition-colors focus:outline-none ${
          isCart ? 'text-white font-bold' : 'text-gray-400 hover:text-white'
        }`}
      >
        <div className="relative">
          <ShoppingBag className={`w-5 h-5 ${isCart ? 'text-[#C4151C]' : 'text-white'}`} />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-[#C4151C] text-white text-[9px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md animate-bounce">
              {cartCount}
            </span>
          )}
        </div>
        <span className="text-[9px] font-mono tracking-wider uppercase mt-1">
          Bag
        </span>
      </button>
    </nav>
  );
};
