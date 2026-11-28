import React from 'react';
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { GarmentRenderer } from './GarmentRenderer';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  wishlistIds: string[];
  onRemoveFromWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onNavigateProduct: (slugOrId: string) => void;
  onOpenFullWishlist?: () => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  products,
  wishlistIds,
  onRemoveFromWishlist,
  onAddToCart,
  onNavigateProduct,
  onOpenFullWishlist
}) => {
  if (!isOpen) return null;

  const savedProducts = products.filter(p => wishlistIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#090909] border-l border-[#202020] shadow-2xl flex flex-col justify-between animate-slideLeft">
          
          {/* Header */}
          <div className="p-5 border-b border-[#1A1A1A] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#C4151C] fill-current" />
              <span className="font-editorial text-base font-bold text-white tracking-wider uppercase">
                SAVED VAULT ({savedProducts.length})
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {savedProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                <Heart className="w-12 h-12 text-gray-700 stroke-[1.2]" />
                <h4 className="font-editorial text-base text-white font-bold">Your Saved Vault is Empty</h4>
                <p className="text-xs font-mono text-gray-500 max-w-xs">
                  Save heavyweight streetwear drops by clicking the heart icon on any article card.
                </p>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-[#C4151C] text-white font-mono text-xs font-bold uppercase tracking-wider rounded mt-2"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              savedProducts.map((prod) => (
                <div 
                  key={prod.id}
                  className="p-3 bg-[#111111] border border-[#222222] rounded-xl flex gap-3.5 items-center justify-between group"
                >
                  <div 
                    onClick={() => {
                      onClose();
                      onNavigateProduct(prod.slug || prod.id);
                    }}
                    className="w-16 h-20 bg-[#161616] rounded border border-[#262626] overflow-hidden flex-shrink-0 cursor-pointer flex items-center justify-center"
                  >
                    {prod.frontImage ? (
                      <img src={prod.frontImage} alt={prod.name} className="w-full h-full object-cover" />
                    ) : (
                      <GarmentRenderer product={prod} view="front" className="w-full h-full" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div 
                      onClick={() => {
                        onClose();
                        onNavigateProduct(prod.slug || prod.id);
                      }}
                      className="font-editorial text-xs font-bold text-white hover:text-[#C4151C] transition-colors truncate cursor-pointer"
                    >
                      {prod.name}
                    </div>
                    <div className="text-[10px] font-mono text-gray-400 mt-0.5">
                      {prod.weightGsm || 280} GSM • {prod.defaultColor || 'Vintage Black'}
                    </div>
                    <div className="font-mono text-xs font-bold text-white mt-1">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 items-end">
                    <button
                      type="button"
                      onClick={() => onRemoveFromWishlist(prod.id)}
                      className="text-gray-500 hover:text-rose-400 transition-colors p-1"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(prod, 'L', prod.defaultColor || 'Vintage Black', 1);
                        onRemoveFromWishlist(prod.id);
                      }}
                      className="px-2.5 py-1 bg-[#1A1A1A] hover:bg-[#C4151C] text-white text-[10px] font-mono font-bold uppercase rounded border border-[#303030] hover:border-[#C4151C] transition-colors flex items-center gap-1"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Move</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-5 border-t border-[#1A1A1A] space-y-2">
            {savedProducts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  savedProducts.forEach(p => {
                    onAddToCart(p, 'L', p.defaultColor || 'Vintage Black', 1);
                    onRemoveFromWishlist(p.id);
                  });
                  onClose();
                }}
                className="btn-sheen w-full py-3 bg-[#C4151C] hover:bg-[#A30F15] text-white text-xs font-mono font-bold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2"
              >
                <span>Move All to Vault Bag</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onOpenFullWishlist && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullWishlist();
                }}
                className="w-full py-2.5 bg-[#141418] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white text-[11px] font-mono uppercase tracking-wider rounded transition-colors"
              >
                Open Full Saved Vault Page
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
