import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Heart, Ruler, Star, Check, ArrowRight, Truck } from 'lucide-react';
import { Product } from '../types';
import { isProductOutOfStock, isSizeBlocked, getFirstAvailableSize } from '../utils/inventory';

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onBuyNow: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onNavigateFullPage: (product: Product) => void;
  onOpenSizeGuide: () => void;
  isInWishlist?: boolean;
  onToggleWishlist?: (productId: string) => void;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  onNavigateFullPage,
  onOpenSizeGuide,
  isInWishlist = false,
  onToggleWishlist
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [selectedColor, setSelectedColor] = useState<string>('Vintage Black');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(getFirstAvailableSize(product));
      setSelectedColor(product.defaultColor || product.colors?.[0]?.name || 'Vintage Black');
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  if (!product) return null;

  const outOfStock = isProductOutOfStock(product);
  const selectedSizeBlocked = isSizeBlocked(product, selectedSize);

  const discount = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleAdd = () => {
    if (outOfStock || selectedSizeBlocked) return;
    onAddToCart(product, selectedSize, selectedColor, quantity, product.frontImage);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="fixed inset-0" onClick={onClose} />

      {/* Slide-Over Select Options Drawer (Bonkers Corner #Product-Drawer Style) */}
      <div className="relative z-10 w-full max-w-md bg-[#0A0A0A] border-l border-[#222222] h-full flex flex-col justify-between shadow-2xl overflow-hidden">
        
        {/* Top Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1C1C1C] bg-[#0D0D0D]">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-white">
            Select Options
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Product Preview Header */}
          <div className="flex gap-4">
            <div className="w-24 h-32 rounded-lg overflow-hidden bg-[#141414] border border-[#222] flex-shrink-0">
              <img
                src={product.frontImage || '/uploads/tsv_01_1795362397490_a42617a4.jpg'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400">
                <span className="text-[#C4151C] font-bold">{product.weightGsm || 280} GSM</span>
                <span>•</span>
                <span>{product.categoryName}</span>
              </div>

              <h3 className="font-editorial text-sm sm:text-base font-bold text-white leading-snug">
                {product.name}
              </h3>

              <div className="flex items-center gap-1 text-xs text-amber-400 font-mono">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="text-white font-bold">{(product.rating || 4.9).toFixed(1)}</span>
                <span className="text-gray-500">({product.reviewsCount || 20} reviews)</span>
              </div>

              <div className="flex items-baseline gap-2 pt-1 font-mono">
                <span className="text-lg font-black text-white">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <>
                    <span className="text-xs text-gray-500 line-through">
                      ₹{product.compareAtPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] font-bold text-[#C4151C]">
                      ({discount}% OFF)
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs font-sans text-gray-400 leading-relaxed line-clamp-3 border-t border-[#181818] pt-4">
            {product.description}
          </p>

          {/* Colorway Selector */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                Colorway: <strong className="text-white">{selectedColor}</strong>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all ${
                        active
                          ? 'bg-[#1A1A1A] border-[#C4151C] text-white'
                          : 'bg-[#101010] border-[#262626] text-gray-400 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-gray-400 uppercase tracking-wider">
                Size: <strong className="text-white">{selectedSize}</strong>
              </span>
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="flex items-center gap-1 text-[#C4151C] hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size Chart</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {(product.sizes || ['S', 'M', 'L', 'XL', 'XXL']).map((sz) => {
                const blocked = isSizeBlocked(product, sz);
                const active = selectedSize === sz && !blocked;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={blocked}
                    title={blocked ? `Size ${sz} is out of stock` : `Select size ${sz}`}
                    onClick={() => !blocked && setSelectedSize(sz)}
                    className={`py-2.5 rounded-lg text-xs font-mono font-bold uppercase border transition-all ${
                      blocked
                        ? 'bg-[#0A0A0C] text-zinc-600 border-zinc-800 line-through opacity-50 cursor-not-allowed'
                        : active
                        ? 'bg-white text-black border-white shadow-md'
                        : 'bg-[#121212] text-gray-300 border-[#282828] hover:border-gray-500'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dispatch highlight */}
          <div className="p-3 rounded-lg bg-[#111111] border border-[#1E1E1E] text-[11px] font-mono text-gray-300 flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[#C4151C] flex-shrink-0" />
            <span>Dispatches within 48 hrs • Extra 5% OFF on prepaid UPI / Cards</span>
          </div>
        </div>

        {/* Sticky Drawer Footer Actions */}
        <div className="p-5 border-t border-[#1C1C1C] bg-[#0D0D0D] space-y-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={outOfStock || selectedSizeBlocked}
              onClick={handleAdd}
              className={`flex-1 py-3.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                outOfStock || selectedSizeBlocked
                  ? 'bg-zinc-900 border border-rose-500/40 text-rose-300 cursor-not-allowed'
                  : addedFeedback
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#C4151C] hover:bg-[#D91B22] text-white'
              }`}
            >
              {outOfStock ? (
                <span>Currently Out of Stock</span>
              ) : selectedSizeBlocked ? (
                <span>Size {selectedSize} Unavailable</span>
              ) : addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added To Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add To Bag • ₹{(product.price * quantity).toLocaleString('en-IN')}</span>
                </>
              )}
            </button>

            {onToggleWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`px-3.5 rounded-lg border flex items-center justify-center transition-colors ${
                  isInWishlist
                    ? 'bg-[#C4151C]/20 border-[#C4151C] text-[#C4151C]'
                    : 'bg-[#141414] border-[#2A2A2A] text-gray-300 hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock || selectedSizeBlocked}
            onClick={() => {
              if (outOfStock || selectedSizeBlocked) return;
              onClose();
              onBuyNow(product, selectedSize, selectedColor, quantity, product.frontImage);
            }}
            className="w-full py-3 rounded-lg bg-white text-black hover:bg-gray-200 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed font-mono text-xs font-bold uppercase tracking-wider transition-colors"
          >
            {outOfStock ? 'Sold Out' : 'Buy It Now (Express Checkout)'}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigateFullPage(product);
            }}
            className="w-full py-1.5 text-[11px] font-mono text-gray-400 hover:text-white flex items-center justify-center gap-1 transition-colors"
          >
            <span>View Full Garment Specs &amp; Reviews</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
