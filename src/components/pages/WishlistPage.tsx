import React from 'react';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product } from '../../types';
import { PageShell } from './PageShell';
import { ProductCard } from '../ProductCard';

interface WishlistPageProps {
  products: Product[];
  wishlistIds: string[];
  onNavigate: (path: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  products,
  wishlistIds,
  onNavigate,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
}) => {
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleMoveAll = () => {
    savedProducts.forEach((p) => {
      onAddToCart(p, 'L', p.defaultColor || 'Vintage Black', 1, p.frontImage);
      onToggleWishlist(p.id);
    });
    onNavigate('/cart');
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="CURATED PERSONAL VAULT"
      title={`Saved Wishlist (${savedProducts.length})`}
      subtitle="Shortlisted heavyweight pieces preserved across sessions. Move items to your bag before batch sizes run dry."
      breadcrumbs={[{ label: 'Saved Wishlist' }]}
      onNavigate={onNavigate}
      rightSlot={
        savedProducts.length > 0 ? (
          <button
            type="button"
            onClick={handleMoveAll}
            className="btn-sheen inline-flex items-center gap-2 px-5 py-3 bg-[#C4151C] hover:bg-[#E11D26] text-white text-xs font-mono font-bold uppercase tracking-widest rounded-full transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Move All to Bag</span>
          </button>
        ) : null
      }
    >
      {savedProducts.length === 0 ? (
        <div className="studio-card p-12 sm:p-16 text-center rounded-2xl space-y-4">
          <Heart className="w-12 h-12 text-zinc-700 mx-auto" />
          <h2 className="font-editorial text-2xl font-bold uppercase text-white">Your Saved Vault Is Empty</h2>
          <p className="text-xs font-mono text-zinc-400 max-w-md mx-auto leading-relaxed">
            Tap the heart badge on any 280–420 GSM garment card to save pieces for upcoming drops or comparison.
          </p>
          <a
            href="/collections/all"
            onClick={(e) => handleLink(e, '/collections/all')}
            className="btn-sheen inline-flex items-center gap-2 px-6 py-3 bg-[#C4151C] hover:bg-[#E11D26] text-white text-xs font-mono font-bold uppercase tracking-widest rounded-lg"
          >
            <span>Explore Full Archive</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 2xl:gap-7">
          {savedProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onOpenDetail={(p) => onNavigate(`/products/${p.slug || p.id}`)}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
              isInWishlist={true}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </PageShell>
  );
};
