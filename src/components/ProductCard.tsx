import React, { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types';
import { GarmentRenderer } from './GarmentRenderer';
import { isProductOutOfStock, isSizeBlocked, getFirstAvailableSize } from '../utils/inventory';

interface ProductCardProps {
  product: Product;
  onOpenDetail: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  isInWishlist?: boolean;
  onToggleWishlist?: (productId: string) => void;
  showQuickSizesOnHover?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenDetail,
  onQuickView,
  onAddToCart,
  isInWishlist = false,
  onToggleWishlist,
  showQuickSizesOnHover = true
}) => {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [heartPop, setHeartPop] = useState(false);

  const activeColor = product.colors?.[selectedColorIdx]?.name || product.defaultColor || 'Vintage Black';
  const outOfStock = isProductOutOfStock(product);
  const discount = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const fallbackImg = '/uploads/tsv_Black_T-Shirt_with_Veni_Vidi_Vici_Print_1792918624327_cabc38ab.png';

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 400);
    if (onToggleWishlist) onToggleWishlist(product.id);
  };

  return (
    <article className="group flex flex-col text-left select-none transition-transform duration-300 ease-out hover:-translate-y-1">
      {/* FULL-BLEED 3:4 PORTRAIT MEDIA STAGE WITH STUDIO GRADING */}
      <div
        onClick={() => onOpenDetail(product)}
        className="relative w-full aspect-[3/4] rounded-lg sm:rounded-xl overflow-hidden bg-[#0F0F13] border border-white/[0.08] group-hover:border-[#C4151C]/50 group-hover:shadow-[0_18px_38px_-14px_rgba(196,21,28,0.3)] transition-all duration-500 cursor-pointer"
      >
        {/* Primary Image */}
        {product.frontImage && !imgError ? (
          <img
            src={product.frontImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover object-center filter brightness-[0.94] contrast-[1.05] saturate-[0.95] transition-all duration-700 ease-out ${
              product.backImage
                ? 'group-hover:opacity-0 group-hover:scale-105'
                : 'group-hover:scale-105 group-hover:brightness-100'
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#0C0C0F]">
            <GarmentRenderer product={product} view="front" showPriceTag={false} className="w-full h-full" />
          </div>
        )}

        {/* Secondary Crossfade Image on Hover */}
        {product.backImage && (
          <img
            src={product.backImage}
            alt={`${product.name} alternate view`}
            loading="lazy"
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = fallbackImg; }}
            className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.95] contrast-[1.06] opacity-0 group-hover:opacity-100 scale-100 group-hover:scale-105 transition-all duration-700 ease-out"
          />
        )}

        {/* Harmonized Studio Dark Rim Vignette Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#060608]/80 via-transparent to-black/25 ring-1 ring-inset ring-white/[0.06]" />

        {/* Subtle Top-to-Bottom Diagonal Shine Sweep on Hover */}
        <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-transparent via-white/[0.05] to-transparent" />

        {/* TOP LEFT BADGE (Sold Out / Save % / New) */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col items-start gap-1">
          {outOfStock ? (
            <span className="px-2 py-0.5 rounded bg-zinc-900/95 border border-rose-500/60 text-rose-300 text-[9px] sm:text-[10px] font-mono font-bold tracking-wider uppercase shadow-lg">
              Sold Out
            </span>
          ) : discount > 0 ? (
            <span className="px-2 py-0.5 rounded bg-gradient-to-r from-[#C4151C] to-[#9E0F14] text-white text-[9px] sm:text-[10px] font-mono font-bold tracking-wider uppercase shadow-lg border border-white/10">
              Save {discount}%
            </span>
          ) : product.isNew ? (
            <span className="px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/15 text-[#F5F3EE] text-[9px] sm:text-[10px] font-mono font-bold tracking-wider uppercase">
              New Drop
            </span>
          ) : null}
        </div>

        {/* TOP RIGHT WISHLIST HEART BUTTON */}
        {onToggleWishlist && (
          <button
            type="button"
            aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={handleHeartClick}
            className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-200 ${
              heartPop ? 'animate-heart-pop' : ''
            } ${
              isInWishlist
                ? 'bg-[#C4151C] border-[#C4151C] text-white shadow-[0_0_15px_rgba(196,21,28,0.6)]'
                : 'bg-black/60 border-white/15 text-white/85 hover:bg-black/85 hover:border-[#C4151C]/60 hover:text-[#E11D26]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 transition-transform ${isInWishlist ? 'fill-current scale-110' : ''}`} />
          </button>
        )}

        {/* Dual-Angle Indicator Dots when hovering */}
        {product.backImage && (
          <div className="hidden sm:flex items-center gap-1.5 absolute top-3.5 left-1/2 -translate-x-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <span className="w-1.5 h-1.5 rounded-full bg-white/40 group-hover:bg-white/30" />
            <span className="w-2.5 h-1.5 rounded-full bg-[#C4151C]" />
          </div>
        )}

        {/* DESKTOP & TABLET HOVER QUICK ADD / SIZE SELECTOR BAR */}
        <div className="hidden md:flex flex-col gap-1.5 absolute inset-x-2.5 bottom-2.5 z-10 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
          {outOfStock ? (
            <div className="w-full py-2 bg-zinc-950/90 border border-rose-500/40 text-rose-300 text-[10px] font-mono font-bold uppercase tracking-widest rounded-md text-center">
              Out of Stock
            </div>
          ) : (
            <>
              {showQuickSizesOnHover && (
                <div className="flex items-center justify-center gap-1 bg-[#09090C]/90 backdrop-blur-xl border border-white/15 rounded-md p-1 shadow-xl">
                  {(product.sizes || ['S', 'M', 'L', 'XL', 'XXL']).slice(0, 5).map((sz) => {
                    const blocked = isSizeBlocked(product, sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={blocked}
                        title={blocked ? `Size ${sz} is out of stock` : `Quick add ${sz}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!blocked) onAddToCart(product, sz, activeColor, 1, product.frontImage);
                        }}
                        className={`flex-1 py-1 text-[10px] font-mono font-bold rounded transition-colors ${
                          blocked
                            ? 'text-zinc-600 line-through cursor-not-allowed opacity-45'
                            : 'text-gray-200 hover:bg-[#C4151C] hover:text-white'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              )}

              {onQuickView && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickView(product);
                  }}
                  className="btn-sheen w-full py-2 bg-[#F5F3EE] text-[#060608] hover:bg-[#C4151C] hover:text-white text-[10px] xl:text-[11px] font-mono font-bold uppercase tracking-wider rounded-md shadow-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Select Options</span>
                </button>
              )}
            </>
          )}
        </div>

        {/* MOBILE & SMALL TABLET COMPACT QUICK-ADD FLOATING BUTTON */}
        {!outOfStock && (
          <button
            type="button"
            aria-label="Quick select options"
            onClick={(e) => {
              e.stopPropagation();
              if (onQuickView) {
                onQuickView(product);
              } else {
                onAddToCart(product, getFirstAvailableSize(product), activeColor, 1, product.frontImage);
              }
            }}
            className="md:hidden absolute bottom-2 right-2 z-10 w-8 h-8 rounded-full bg-[#F5F3EE] text-[#060608] hover:bg-[#C4151C] hover:text-white shadow-lg flex items-center justify-center active:scale-90 transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* CLEAN EDITORIAL METADATA BELOW IMAGE */}
      <div className="pt-2.5 sm:pt-3 space-y-1">
        {/* Rating + GSM Row */}
        <div className="flex items-center justify-between text-[10px] font-mono">
          <div className="flex items-center gap-1 text-[#D4AF37]">
            <Star className="w-3 h-3 fill-current" />
            <span className="text-[#F5F3EE] font-bold">{(product.rating || 4.9).toFixed(1)}</span>
            <span className="text-zinc-500">({product.reviewsCount || 18})</span>
          </div>
          <span className="text-zinc-500 uppercase tracking-wider">{product.weightGsm || 280} GSM</span>
        </div>

        {/* Title */}
        <h3
          onClick={() => onOpenDetail(product)}
          className="font-sans text-xs sm:text-[13px] 2xl:text-sm font-semibold text-[#F5F3EE] group-hover:text-[#E11D26] transition-colors line-clamp-1 cursor-pointer tracking-wide"
        >
          {product.name}
        </h3>

        {/* Price + Interactive Color Dots */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-baseline gap-2 font-mono">
            <span className="text-xs sm:text-sm 2xl:text-base font-bold text-[#F5F3EE]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[10px] sm:text-[11px] text-zinc-500 line-through">
                ₹{product.compareAtPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 3).map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedColorIdx(idx);
                  }}
                  className={`w-3 h-3 rounded-full border transition-all ${
                    selectedColorIdx === idx
                      ? 'border-white scale-115 ring-1 ring-white/50'
                      : 'border-white/25 opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
