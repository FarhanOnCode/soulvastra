import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  ShoppingBag, 
  Heart, 
  Share2, 
  ShieldCheck, 
  Truck, 
  RotateCw, 
  Star, 
  Check, 
  Sparkles, 
  Ruler, 
  ChevronRight, 
  ChevronLeft,
  ChevronDown,
  Info,
  Clock,
  MessageSquarePlus,
  X
} from 'lucide-react';
import { Product, ProductColor, ProductReview, CategoryItem } from '../types';
import { GarmentRenderer } from './GarmentRenderer';
import { PincodeChecker } from './PincodeChecker';
import { api } from '../services/api';
import { isProductOutOfStock, isSizeBlocked, getFirstAvailableSize } from '../utils/inventory';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  categories: CategoryItem[];
  onBack: () => void;
  onNavigateProduct: (slugOrId: string) => void;
  onNavigateCategory: (categorySlug: string) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onBuyNow: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onOpenSizeGuide: () => void;
  isInWishlist?: boolean;
  onToggleWishlist?: (productId: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  categories,
  onBack,
  onNavigateProduct,
  onNavigateCategory,
  onAddToCart,
  onBuyNow,
  onOpenSizeGuide,
  isInWishlist = false,
  onToggleWishlist
}) => {
  const [selectedColor, setSelectedColor] = useState<ProductColor>(() => {
    return product.colors?.[0] || { name: product.defaultColor || 'Vintage Black', hex: '#1C1C1E', tagLabel: 'BLACK' };
  });
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeSide, setActiveSide] = useState<'front' | 'back' | 'side' | 'detail'>('front');
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isAddedToast, setIsAddedToast] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Reviews state
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewName, setReviewName] = useState<string>('');
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewFit, setReviewFit] = useState<'true to size' | 'runs oversized' | 'runs small'>('runs oversized');
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string | null>(null);

  // Accordion state
  const [openAccordion, setOpenAccordion] = useState<string | null>('fabric');

  // Sticky bottom bar visibility
  const [showStickyBar, setShowStickyBar] = useState<boolean>(false);
  const ctaButtonRef = useRef<HTMLButtonElement | null>(null);

  // Sync state on product change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedColor(product.colors?.[0] || { name: product.defaultColor || 'Vintage Black', hex: '#1C1C1E', tagLabel: 'BLACK' });
    setSelectedSize(getFirstAvailableSize(product));
    setQuantity(1);
    setActiveSide('front');
    setSelectedImageIdx(0);
    setValidationError(null);

    // Fetch reviews from API
    setLoadingReviews(true);
    api.getProductReviews(product.id)
      .then(res => setReviews(res))
      .catch(() => setReviews([]))
      .finally(() => setLoadingReviews(false));
  }, [product.id]);

  // Observer for sticky CTA bar
  useEffect(() => {
    const handleScroll = () => {
      if (ctaButtonRef.current) {
        const rect = ctaButtonRef.current.getBoundingClientRect();
        setShowStickyBar(rect.bottom < 0);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Compute discount percent
  const discountPercent = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  // Compile image list
  const imageGallery: { type: 'front' | 'back' | 'side' | 'detail'; url?: string; label: string }[] = [
    { type: 'front', url: product.frontImage, label: 'Front Look' },
    { type: 'back', url: product.backImage, label: 'Back Graphic' },
    ...(product.sideImage ? [{ type: 'side' as const, url: product.sideImage, label: 'Side Fit' }] : []),
    ...(product.detailImages || []).map((img, i) => ({ type: 'detail' as const, url: img, label: `Detail ${i + 1}` }))
  ];

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${product.name} — THE SOUL VASTRA`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const getActiveThumbnail = () => {
    const activeImg = imageGallery[selectedImageIdx];
    return activeImg?.url || product.frontImage || '';
  };

  const outOfStock = isProductOutOfStock(product);
  const selectedSizeBlocked = isSizeBlocked(product, selectedSize);

  const handleAdd = () => {
    if (outOfStock) {
      setValidationError('This article is currently marked Out of Stock.');
      return;
    }
    if (!selectedSize || selectedSizeBlocked) {
      setValidationError(`Size ${selectedSize || ''} is currently unavailable / out of stock.`);
      return;
    }
    setValidationError(null);
    onAddToCart(product, selectedSize, selectedColor.name, quantity, getActiveThumbnail());
    setIsAddedToast(true);
    setTimeout(() => setIsAddedToast(false), 2500);
  };

  const handleInstantBuy = () => {
    if (outOfStock) {
      setValidationError('This article is currently marked Out of Stock.');
      return;
    }
    if (!selectedSize || selectedSizeBlocked) {
      setValidationError(`Size ${selectedSize || ''} is currently unavailable / out of stock.`);
      return;
    }
    setValidationError(null);
    onBuyNow(product, selectedSize, selectedColor.name, quantity, getActiveThumbnail());
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    try {
      setReviewSubmitting(true);
      await api.submitReview(product.id, {
        rating: reviewRating,
        title: reviewTitle || 'Verified Owner',
        comment: reviewComment.trim(),
        fitFeedback: reviewFit,
        sizePurchased: selectedSize,
        authorName: reviewName.trim() || 'Verified Buyer'
      });

      setReviewSuccessMsg('Your review was successfully verified and published.');
      // Refresh reviews list
      const updated = await api.getProductReviews(product.id);
      setReviews(updated);
      setTimeout(() => {
        setIsReviewModalOpen(false);
        setReviewSuccessMsg(null);
        setReviewComment('');
        setReviewTitle('');
      }, 1500);
    } catch (err: any) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const relatedProducts = allProducts
    .filter(p => p.id !== product.id && (p.category === product.category || p.isFeatured))
    .slice(0, 4);

  return (
    <div className="relative min-h-screen bg-[#050505] text-white pt-4 pb-24 animate-fadeIn">
      
      {/* TOP BREADCRUMBS & NAVIGATION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-[#1A1A1A]">
          <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
            <button 
              onClick={onBack}
              className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Catalog</span>
            </button>
            <ChevronRight className="w-3 h-3 text-gray-600" />
            <button 
              onClick={() => onNavigateCategory(product.category)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              {product.categoryName || 'Oversized Streetwear'}
            </button>
            <ChevronRight className="w-3 h-3 text-gray-600" />
            <span className="text-gray-200 font-bold truncate max-w-[200px] sm:max-w-none">{product.name}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-gray-400 hover:text-white bg-[#111111] hover:bg-[#1C1C1C] border border-[#222222] rounded transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
            </button>

            {onToggleWishlist && (
              <button
                onClick={() => onToggleWishlist(product.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border rounded transition-colors ${
                  isInWishlist
                    ? 'bg-[#C4151C]/20 border-[#C4151C] text-[#C4151C]'
                    : 'bg-[#111111] border-[#222222] text-gray-400 hover:text-white'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isInWishlist ? 'fill-current text-[#C4151C]' : ''}`} />
                <span>{isInWishlist ? 'Saved' : 'Wishlist'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MAIN TWO-COLUMN EDITORIAL DISPLAY */}
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 2xl:gap-16">
          
          {/* ========================================================
              LEFT COLUMN: PHOTOGRAPHY & 3D GARMENT STAGE
          ======================================================== */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Main Stage Viewport */}
            <div className="relative w-full aspect-[4/5] sm:aspect-[3/4] bg-[#0A0A0A] border border-[#222222] rounded-xl overflow-hidden flex items-center justify-center group">
              
              {/* Corner Watermarks & Japanese Badge */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                <span className="px-2.5 py-1 bg-black/80 backdrop-blur-md border border-white/10 rounded text-[10px] font-mono tracking-widest text-[#C4151C] uppercase font-bold">
                  {product.weightGsm || 280} GSM CUSTOM WEAVE
                </span>
                {discountPercent > 0 && (
                  <span className="px-2 py-0.5 bg-[#C4151C] text-white rounded text-[10px] font-mono font-bold">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>

              {/* Front / Back Flip Pill */}
              <div className="absolute top-4 right-4 z-10 inline-flex items-center p-1 bg-black/70 backdrop-blur-md border border-[#333333] rounded-full">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSide('front');
                    setSelectedImageIdx(0);
                  }}
                  className={`px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded-full transition-all ${
                    activeSide === 'front' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSide('back');
                    setSelectedImageIdx(1);
                  }}
                  className={`px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded-full transition-all ${
                    activeSide === 'back' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Back
                </button>
              </div>

              {/* Main Image or Garment Renderer Display */}
              {imageGallery[selectedImageIdx]?.url ? (
                <div className="relative w-full h-full flex items-center justify-center p-4">
                  <img
                    src={imageGallery[selectedImageIdx]?.url}
                    alt={`${product.name} - ${imageGallery[selectedImageIdx]?.label}`}
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8">
                  <GarmentRenderer
                    product={product}
                    color={selectedColor}
                    view={activeSide === 'back' ? 'back' : 'front'}
                    className="w-full h-full max-h-[500px]"
                  />
                </div>
              )}

              {/* Subtle Bottom Vignette */}
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-4 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                ARCHIVE {product.id} • STUDIO PHOTOGRAPHY
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
              {imageGallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedImageIdx(idx);
                    setActiveSide(img.type);
                  }}
                  className={`relative w-20 h-24 flex-shrink-0 bg-[#0E0E0E] border rounded-lg overflow-hidden transition-all ${
                    selectedImageIdx === idx
                      ? 'border-[#C4151C] ring-2 ring-[#C4151C]/40'
                      : 'border-[#222222] hover:border-gray-500 opacity-60 hover:opacity-100'
                  }`}
                >
                  {img.url ? (
                    <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] font-mono text-gray-400">
                      {img.type.toUpperCase()}
                    </div>
                  )}
                  <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[8px] font-mono py-0.5 text-center text-gray-300 uppercase">
                    {img.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Value Proposition Bar (Bonkers Corner Style) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              <div className="p-3 bg-[#0D0D0D] border border-[#1E1E1E] rounded text-center">
                <div className="text-[10px] font-mono text-[#C4151C] font-bold uppercase">{product.weightGsm || 280} GSM</div>
                <div className="text-[9px] font-mono text-gray-400 uppercase mt-0.5">Heavy French Terry</div>
              </div>
              <div className="p-3 bg-[#0D0D0D] border border-[#1E1E1E] rounded text-center">
                <div className="text-[10px] font-mono text-emerald-400 font-bold uppercase">Pre-Shrunk</div>
                <div className="text-[9px] font-mono text-gray-400 uppercase mt-0.5">Zero Shrinkage</div>
              </div>
              <div className="p-3 bg-[#0D0D0D] border border-[#1E1E1E] rounded text-center">
                <div className="text-[10px] font-mono text-white font-bold uppercase">Free Air Dispatch</div>
                <div className="text-[9px] font-mono text-gray-400 uppercase mt-0.5">On orders &gt; ₹1,999</div>
              </div>
              <div className="p-3 bg-[#0D0D0D] border border-[#1E1E1E] rounded text-center">
                <div className="text-[10px] font-mono text-yellow-400 font-bold uppercase">7-Day Return</div>
                <div className="text-[9px] font-mono text-gray-400 uppercase mt-0.5">Reverse Pickup</div>
              </div>
            </div>
          </div>

          {/* ========================================================
              RIGHT COLUMN: COMMERCE ENGINE & SPECIFICATIONS
          ======================================================== */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Header: Title, SKU & Star Rating */}
            <div>
              <div className="flex items-center justify-between text-xs font-mono text-gray-400 mb-1.5">
                <span className="uppercase tracking-widest text-[#C4151C]">THE SOUL VASTRA 2026 ARCHIVE</span>
                <span>SKU: {product.id}</span>
              </div>

              <h1 className="font-editorial text-2xl sm:text-3xl font-bold tracking-wide text-white leading-tight">
                {product.name}
              </h1>

              <p className="text-xs font-mono text-gray-400 mt-1">
                {product.fit || 'Signature Oversized Boxy Streetwear Cut'} • {product.fabric || '100% Combed Heavy Cotton'}
              </p>

              {/* Verified Star Rating Summary */}
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#1C1C1C]">
                <div className="flex items-center text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-xs font-mono font-bold text-white">{product.rating || 5.0}</span>
                <span className="text-xs font-mono text-gray-500">
                  ({reviews.length > 0 ? reviews.length : (product.reviewsCount || 1)} verified owners)
                </span>
                <span className="text-gray-600">•</span>
                {outOfStock ? (
                  <span className="text-[11px] font-mono text-rose-400 font-bold">Currently Out of Stock</span>
                ) : (
                  <span className="text-[11px] font-mono text-emerald-400">In Stock Ready to Dispatch</span>
                )}
              </div>
            </div>

            {/* Price Presentation */}
            <div className="p-4 bg-[#0A0A0A] border border-[#222222] rounded-lg">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-3xl font-black text-white">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>

                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <>
                    <span className="font-mono text-base text-gray-500 line-through">
                      ₹{product.compareAtPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="px-2 py-0.5 bg-[#C4151C]/20 border border-[#C4151C]/40 text-[#FF4D4D] text-xs font-mono font-bold rounded">
                      SAVE ₹{(product.compareAtPrice - product.price).toLocaleString('en-IN')} ({discountPercent}%)
                    </span>
                  </>
                )}
              </div>

              <div className="text-[11px] font-mono text-gray-400 mt-1.5 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Inclusive of all taxes. Free Air Dispatch applied on checkout.</span>
              </div>
            </div>

            {/* Colorway Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="uppercase text-gray-400 tracking-wider">
                    Colorway: <span className="text-white font-bold">{selectedColor.name}</span>
                  </span>
                  <span className="text-[10px] text-gray-500 font-japanese">色相</span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((col) => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setSelectedColor(col)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-all ${
                        selectedColor.name === col.name
                          ? 'border-[#C4151C] bg-[#1A1A1A] text-white shadow-lg shadow-red-950/20 ring-1 ring-[#C4151C]'
                          : 'border-[#262626] bg-[#0E0E0E] text-gray-400 hover:border-gray-500 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/50"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Matrix & Size Guide */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="uppercase text-gray-400 tracking-wider">
                  Select Size: <span className="text-white font-bold">{selectedSize}</span>
                </span>

                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="flex items-center gap-1.5 text-gray-300 hover:text-[#C4151C] transition-colors underline underline-offset-4"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Chart &amp; Fit Guide</span>
                </button>
              </div>

              {/* Size Pills */}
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
                      onClick={() => {
                        if (blocked) return;
                        setSelectedSize(sz);
                        setValidationError(null);
                      }}
                      className={`h-11 flex flex-col items-center justify-center rounded-lg border font-mono text-sm font-bold transition-all ${
                        blocked
                          ? 'border-zinc-800 bg-[#0A0A0D] text-zinc-600 line-through opacity-50 cursor-not-allowed'
                          : active
                          ? 'border-[#C4151C] bg-[#C4151C] text-white shadow-lg shadow-red-950/40'
                          : 'border-[#2A2A2A] bg-[#111111] text-gray-300 hover:border-gray-500 hover:text-white'
                      }`}
                    >
                      <span>{sz}</span>
                    </button>
                  );
                })}
              </div>

              {/* Stock Urgency Tag */}
              {outOfStock ? (
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-rose-400 font-bold pt-0.5">
                  <span>All sizes for this article are currently Out of Stock</span>
                </div>
              ) : product.outOfStockSizes && product.outOfStockSizes.length > 0 ? (
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-amber-400 pt-0.5">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>
                    Sold out sizes: {product.outOfStockSizes.join(', ')} • Size {selectedSize} ready to ship
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-amber-400 pt-0.5">
                  <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                  <span>Popular oversized fit • Low units remaining in size {selectedSize}</span>
                </div>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-mono uppercase text-gray-400 tracking-wider">Quantity:</span>
              <div className="inline-flex items-center border border-[#2E2E2E] bg-[#111111] rounded">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-gray-400 hover:text-white disabled:text-gray-600 transition-colors"
                >
                  -
                </button>
                <span className="w-8 text-center text-xs font-mono font-bold text-white">{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= 10}
                  onClick={() => setQuantity(q => Math.min(10, q + 1))}
                  className="px-3 py-1.5 text-gray-400 hover:text-white disabled:text-gray-600 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {validationError && (
              <div className="p-3 bg-red-950/30 border border-red-800/40 rounded text-xs font-mono text-red-300">
                {validationError}
              </div>
            )}

            {/* Action Buttons: Add to Bag & Buy Now */}
            <div className="space-y-2.5 pt-2">
              <button
                ref={ctaButtonRef}
                type="button"
                disabled={outOfStock || selectedSizeBlocked}
                onClick={handleAdd}
                className={`btn-sheen w-full py-4 font-mono font-bold text-sm uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 group ${
                  outOfStock || selectedSizeBlocked
                    ? 'bg-zinc-900 border border-rose-500/40 text-rose-300 cursor-not-allowed'
                    : 'bg-gradient-to-r from-[#C4151C] to-[#9E0F14] hover:from-[#E11D26] hover:to-[#C4151C] text-white shadow-[0_12px_28px_-8px_rgba(196,21,28,0.6)]'
                }`}
              >
                <ShoppingBag className="w-4 h-4 transition-transform group-hover:scale-110" />
                <span>
                  {outOfStock
                    ? 'Currently Out of Stock'
                    : selectedSizeBlocked
                    ? `Size ${selectedSize} Unavailable`
                    : isAddedToast
                    ? 'Added to Vault Bag!'
                    : 'Add to Vault Bag'}
                </span>
              </button>

              <button
                type="button"
                disabled={outOfStock || selectedSizeBlocked}
                onClick={handleInstantBuy}
                className="w-full py-3.5 bg-[#F5F3EE] hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-[#060608] font-mono font-bold text-xs uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <span>{outOfStock ? 'Restocking Soon' : 'Express Buy Now (1-Click UPI / Card / COD)'}</span>
              </button>
            </div>

            {/* Pincode & Delivery Date Estimator */}
            <div className="pt-2">
              <PincodeChecker />
            </div>

            {/* Accordion: Fabric, Fit, Care & Shipping */}
            <div className="border-t border-[#1F1F1F] pt-4 space-y-2">
              
              {/* Item 1: Fabric & Craftsmanship */}
              <div className="border border-[#1E1E1E] bg-[#0A0A0A] rounded overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'fabric' ? null : 'fabric')}
                  className="w-full p-3.5 flex items-center justify-between text-left text-xs font-mono text-white font-bold uppercase tracking-wider hover:bg-white/5 transition-colors"
                >
                  <span>Fabric &amp; Craftsmanship</span>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openAccordion === 'fabric' ? 'rotate-180' : ''}`} />
                </button>
                {openAccordion === 'fabric' && (
                  <div className="p-3.5 pt-0 text-xs font-mono text-gray-300 space-y-2 border-t border-[#181818]">
                    <p>{product.description || 'Crafted from ultra-heavyweight combed cotton with dropped shoulders and thick collar ribbing.'}</p>
                    <ul className="list-disc pl-4 space-y-1 text-gray-400 text-[11px]">
                      <li>Fabric: {product.fabric || '100% Combed Heavyweight Loopback Cotton'}</li>
                      <li>Weight: {product.weightGsm || 280} GSM ultra-heavy luxury weight</li>
                      <li>Double-needle construction across collar, sleeves, and hem</li>
                      <li>Pre-shrunk fabric to preserve structural boxy drape across washes</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Item 2: Size & Fit Specs */}
              <div className="border border-[#1E1E1E] bg-[#0A0A0A] rounded overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'fit' ? null : 'fit')}
                  className="w-full p-3.5 flex items-center justify-between text-left text-xs font-mono text-white font-bold uppercase tracking-wider hover:bg-white/5 transition-colors"
                >
                  <span>Size &amp; Street Silhouette</span>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openAccordion === 'fit' ? 'rotate-180' : ''}`} />
                </button>
                {openAccordion === 'fit' && (
                  <div className="p-3.5 pt-0 text-xs font-mono text-gray-300 space-y-2 border-t border-[#181818]">
                    <p>Designed with a deliberate dropped shoulder, relaxed chest, and cropped or classic streetwear drape.</p>
                    <div className="text-[11px] text-gray-400 space-y-1">
                      <div>• Model is 6&apos;1&quot; (185 cm) wearing size L for oversized look.</div>
                      <div>• For true streetwear drape, choose your regular size.</div>
                      <div>• For a closer standard fit, size down one step.</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Item 3: Dispatch & Free Exchange */}
              <div className="border border-[#1E1E1E] bg-[#0A0A0A] rounded overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'shipping' ? null : 'shipping')}
                  className="w-full p-3.5 flex items-center justify-between text-left text-xs font-mono text-white font-bold uppercase tracking-wider hover:bg-white/5 transition-colors"
                >
                  <span>Delivery, COD &amp; 7-Day Exchange</span>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openAccordion === 'shipping' ? 'rotate-180' : ''}`} />
                </button>
                {openAccordion === 'shipping' && (
                  <div className="p-3.5 pt-0 text-xs font-mono text-gray-300 space-y-2 border-t border-[#181818]">
                    <div className="space-y-1 text-[11px] text-gray-400">
                      <div>• Complimentary Express Air Dispatch on orders over ₹1,999.</div>
                      <div>• Cash on Delivery (COD) available across India with phone/SMS verification.</div>
                      <div>• Orders dispatched within 24 hours from Mumbai studio.</div>
                      <div>• 7-day hassle-free reverse pickup exchange for size changes.</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Item 4: Wash & Care */}
              <div className="border border-[#1E1E1E] bg-[#0A0A0A] rounded overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'care' ? null : 'care')}
                  className="w-full p-3.5 flex items-center justify-between text-left text-xs font-mono text-white font-bold uppercase tracking-wider hover:bg-white/5 transition-colors"
                >
                  <span>Wash &amp; Care Directives</span>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openAccordion === 'care' ? 'rotate-180' : ''}`} />
                </button>
                {openAccordion === 'care' && (
                  <div className="p-3.5 pt-0 text-xs font-mono text-gray-300 space-y-2 border-t border-[#181818]">
                    <ul className="list-disc pl-4 space-y-1 text-[11px] text-gray-400">
                      <li>Machine wash cold (30°C) inside out with dark colors</li>
                      <li>Hang dry in shade to preserve cotton density and collar elasticity</li>
                      <li>Do not iron directly on high-density prints or embroidery</li>
                      <li>Do not bleach or dry clean</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ========================================================
            VERIFIED REVIEWS & SOCIAL PROOF SECTION
        ======================================================== */}
        <section className="mt-20 pt-12 border-t border-[#1F1F1F]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#C4151C] uppercase tracking-widest">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>Owner Testimonials</span>
              </div>
              <h2 className="font-editorial text-2xl font-bold tracking-wide text-white mt-1">
                Verified Customer Feedback
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIsReviewModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#1A1A1A] hover:bg-[#C4151C] border border-[#333333] hover:border-[#C4151C] text-white text-xs font-mono font-bold uppercase tracking-wider rounded transition-all"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Write a Review</span>
            </button>
          </div>

          {/* Rating Summary Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-[#0A0A0A] border border-[#202020] rounded-xl mb-8">
            <div className="text-center md:border-r border-[#1C1C1C] md:pr-6">
              <div className="font-mono text-4xl font-black text-white">{product.rating || 5.0}</div>
              <div className="flex items-center justify-center text-yellow-400 my-1.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <div className="text-xs font-mono text-gray-500">Based on {reviews.length} verified reviews</div>
            </div>

            <div className="space-y-1.5 md:border-r border-[#1C1C1C] md:px-6 text-xs font-mono">
              <div className="text-gray-400 uppercase text-[10px] tracking-wider mb-1">Fit Assessment:</div>
              <div className="flex items-center justify-between text-gray-300">
                <span>Runs Oversized</span>
                <span className="text-[#C4151C] font-bold">82%</span>
              </div>
              <div className="w-full bg-[#1A1A1A] h-1.5 rounded-full overflow-hidden">
                <div className="bg-[#C4151C] h-full rounded-full" style={{ width: '82%' }} />
              </div>
              <div className="flex items-center justify-between text-gray-400 text-[10px] pt-1">
                <span>True to size (14%)</span>
                <span>Runs small (4%)</span>
              </div>
            </div>

            <div className="flex flex-col justify-center space-y-1 text-xs font-mono text-gray-400 md:pl-6">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Authentic Fabric Guarantee</span>
              </div>
              <div className="text-[11px] text-gray-500">
                All reviews submitted by customers who ordered through the online vault.
              </div>
            </div>
          </div>

          {/* Reviews List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-5 bg-[#090909] border border-[#1C1C1C] rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-yellow-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[10px] font-mono text-gray-500">{rev.date}</span>
                </div>

                <div className="font-editorial text-sm font-bold text-white tracking-wide">
                  {rev.title}
                </div>

                <p className="text-xs font-mono text-gray-300 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>

                <div className="pt-2 border-t border-[#141414] flex items-center justify-between text-[11px] font-mono text-gray-500">
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <span className="font-bold text-gray-200">{rev.author}</span>
                    {rev.verified && (
                      <span className="flex items-center gap-0.5 text-emerald-400 text-[9px] bg-emerald-950/40 border border-emerald-800/40 px-1.5 py-0.2 rounded">
                        <Check className="w-2.5 h-2.5" /> VERIFIED
                      </span>
                    )}
                  </div>
                  <span>Size {rev.sizePurchased || 'L'}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================
            RELATED STREETWEAR ARTICLES (YOU MAY ALSO LIKE)
        ======================================================== */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#1F1F1F]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-mono text-[#C4151C] uppercase tracking-widest">Complete The Look</span>
                <h2 className="font-editorial text-2xl font-bold tracking-wide text-white mt-1">
                  You May Also Like
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => onNavigateProduct(rel.slug || rel.id)}
                  className="group cursor-pointer bg-[#0A0A0A] border border-[#202020] hover:border-[#C4151C]/60 rounded-lg p-3 transition-all"
                >
                  <div className="relative aspect-[3/4] bg-[#0E0E0E] rounded overflow-hidden flex items-center justify-center mb-3">
                    {rel.frontImage ? (
                      <img src={rel.frontImage} alt={rel.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <GarmentRenderer product={rel} view="front" className="w-full h-full" />
                    )}
                    <span className="absolute top-2 left-2 text-[9px] font-mono px-2 py-0.5 bg-black/80 text-gray-300 rounded uppercase">
                      {rel.weightGsm || 280} GSM
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-editorial text-xs font-bold text-white group-hover:text-[#C4151C] transition-colors truncate">
                      {rel.name}
                    </h3>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-white font-bold">₹{rel.price.toLocaleString('en-IN')}</span>
                      {rel.compareAtPrice && rel.compareAtPrice > rel.price && (
                        <span className="text-gray-500 line-through text-[10px]">₹{rel.compareAtPrice.toLocaleString('en-IN')}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ========================================================
          MOBILE & DESKTOP STICKY BOTTOM BAR (HIGH CONVERSION)
      ======================================================== */}
      {showStickyBar && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#080808]/95 backdrop-blur-xl border-t border-[#262626] p-3 px-4 sm:px-8 shadow-2xl transition-transform animate-slideUp">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            
            <div className="hidden sm:flex items-center gap-3">
              <div className="w-10 h-10 bg-[#121212] rounded border border-[#282828] overflow-hidden flex-shrink-0">
                {product.frontImage ? (
                  <img src={product.frontImage} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <GarmentRenderer product={product} view="front" className="w-full h-full" />
                )}
              </div>
              <div>
                <div className="font-editorial text-xs font-bold text-white truncate max-w-[200px]">{product.name}</div>
                <div className="font-mono text-xs text-white font-black">₹{product.price.toLocaleString('en-IN')}</div>
              </div>
            </div>

            {/* Quick Size Select */}
            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-xs font-mono text-gray-400 uppercase">Size:</span>
              <div className="flex gap-1">
                {(product.sizes || ['S', 'M', 'L', 'XL', 'XXL']).map((sz) => {
                  const blocked = isSizeBlocked(product, sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={blocked}
                      onClick={() => !blocked && setSelectedSize(sz)}
                      className={`px-2.5 py-1 text-xs font-mono rounded border font-bold transition-all ${
                        blocked
                          ? 'bg-[#0A0A0C] text-zinc-600 border-zinc-800 line-through opacity-45 cursor-not-allowed'
                          : selectedSize === sz
                          ? 'bg-[#C4151C] text-white border-[#C4151C]'
                          : 'bg-[#141414] text-gray-400 border-[#2A2A2A] hover:text-white'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sticky Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={outOfStock || selectedSizeBlocked}
                onClick={handleAdd}
                className="px-6 py-2.5 bg-[#C4151C] hover:bg-[#A30F15] disabled:bg-zinc-900 disabled:text-rose-300 disabled:border disabled:border-rose-500/40 disabled:cursor-not-allowed text-white font-mono font-bold text-xs uppercase tracking-wider rounded transition-all flex items-center gap-2"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{outOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
              </button>
              <button
                type="button"
                disabled={outOfStock || selectedSizeBlocked}
                onClick={handleInstantBuy}
                className="hidden sm:flex px-4 py-2.5 bg-white hover:bg-gray-200 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-black font-mono font-bold text-xs uppercase tracking-wider rounded transition-all"
              >
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          WRITE A REVIEW MODAL
      ======================================================== */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-lg bg-[#0E0E0E] border border-[#2E2E2E] rounded-xl p-6 shadow-2xl">
            <button
              onClick={() => setIsReviewModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-xs font-mono text-[#C4151C] uppercase tracking-widest mb-1">
              {product.name}
            </div>
            <h3 className="font-editorial text-lg font-bold text-white mb-4">
              Write a Verified Owner Review
            </h3>

            {reviewSuccessMsg ? (
              <div className="p-4 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 text-xs font-mono rounded text-center">
                <Check className="w-5 h-5 mx-auto mb-1" />
                <span>{reviewSuccessMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs font-mono">
                <div>
                  <label className="block text-gray-400 uppercase tracking-wider mb-1">Rating</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className={`p-1.5 rounded transition-all ${
                          star <= reviewRating ? 'text-yellow-400 scale-110' : 'text-gray-600'
                        }`}
                      >
                        <Star className="w-5 h-5 fill-current" />
                      </button>
                    ))}
                    <span className="text-gray-400 ml-2 font-bold">{reviewRating} of 5 Stars</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-400 uppercase tracking-wider mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aarav Malhotra"
                      value={reviewName}
                      onChange={e => setReviewName(e.target.value)}
                      className="w-full bg-[#161616] border border-[#333333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 uppercase tracking-wider mb-1">Fit Feedback</label>
                    <select
                      value={reviewFit}
                      onChange={e => setReviewFit(e.target.value as any)}
                      className="w-full bg-[#161616] border border-[#333333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
                    >
                      <option value="runs oversized">Runs Oversized (Intended)</option>
                      <option value="true to size">True to Size</option>
                      <option value="runs small">Runs Small</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-400 uppercase tracking-wider mb-1">Headline</label>
                  <input
                    type="text"
                    placeholder="e.g. Heavyweight cotton that drapes perfectly"
                    value={reviewTitle}
                    onChange={e => setReviewTitle(e.target.value)}
                    className="w-full bg-[#161616] border border-[#333333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 uppercase tracking-wider mb-1">Review Comments</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe the fabric weight, collar elasticity, wash durability, and how it fits..."
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    className="w-full bg-[#161616] border border-[#333333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="w-full py-3 bg-[#C4151C] hover:bg-[#A30F15] text-white font-mono font-bold uppercase tracking-wider rounded transition-colors"
                >
                  {reviewSubmitting ? 'Submitting Review...' : 'Publish Verified Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
