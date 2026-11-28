import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShoppingBag, 
  Check, 
  RotateCw, 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Sparkles, 
  Star,
  Ruler
} from 'lucide-react';
import { Product, ProductColor } from '../types';
import { GarmentRenderer } from './GarmentRenderer';
import { PRODUCT_REVIEWS } from '../data/reviews';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onOpenSizeGuide: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onOpenSizeGuide
}) => {
  if (!product) return null;

  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [activeTab, setActiveTab] = useState<'details' | 'fabric' | 'shipping' | 'reviews'>('details');
  const [isAdded, setIsAdded] = useState<boolean>(false);

  // Sync state whenever active product changes
  useEffect(() => {
    if (product) {
      setSelectedColor(null);
      setSelectedSize('');
      setValidationError(null);
      setQuantity(1);
      setActiveSide('front');
      setIsAdded(false);
    }
  }, [product?.id]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAdd = () => {
    if (!selectedSize || !selectedColor) {
      setValidationError(
        !selectedSize && !selectedColor
          ? 'Please select both your size and colorway to continue.'
          : !selectedSize
            ? 'Please select your size (oversized street fit).'
            : 'Please select a colorway.'
      );
      return;
    }
    setValidationError(null);
    const thumb = activeSide === 'back' && product.backImage 
      ? product.backImage 
      : (product.frontImage || '');
    onAddToCart(product, selectedSize, selectedColor.name, quantity, thumb);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 lg:p-10 animate-fadeIn">
      {/* Click outside to close */}
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      <div className="relative w-full max-w-5xl bg-[#0D0D0D] border border-[#262626] rounded-xl shadow-2xl overflow-hidden my-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-[#181818] hover:bg-[#252525] border border-[#333333] text-gray-300 hover:text-white transition-all focus:outline-none"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
          
          {/* LEFT COLUMN: Large Editorial Presentation Stage */}
          <div className="lg:col-span-7 bg-[#070707] p-6 sm:p-10 flex flex-col items-center justify-between border-b lg:border-b-0 lg:border-r border-[#222222] relative overflow-hidden">
            
            {/* Atmospheric subtle radial glow */}
            <div className="absolute inset-0 bg-radial-gradient from-white/5 to-transparent pointer-events-none" />

            {/* Top view indicator pill */}
            <div className="w-full flex items-center justify-between z-10">
              <span className="text-[11px] font-mono tracking-widest text-[#A0A0A0] uppercase">
                {product.id} • {selectedColor ? selectedColor.name : 'SELECT COLORWAY'}
              </span>

              {/* Front / Back Toggle Pill */}
              <div className="inline-flex items-center p-1 bg-[#141414] border border-[#303030] rounded-full">
                <button
                  type="button"
                  onClick={() => setActiveSide('front')}
                  className={`px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider rounded-full transition-all ${
                    activeSide === 'front'
                      ? 'bg-white text-black shadow'
                      : 'text-[#888888] hover:text-white'
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSide('back')}
                  className={`px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider rounded-full transition-all ${
                    activeSide === 'back'
                      ? 'bg-white text-black shadow'
                      : 'text-[#888888] hover:text-white'
                  }`}
                >
                  Back
                </button>
              </div>
            </div>

            {/* Large Interactive Garment Render with 3D Flip & Hanging Color Tags */}
            <div className="relative w-full h-[360px] sm:h-[420px] flex items-center justify-center my-6 perspective-1000">
              <div
                className={`relative w-[280px] sm:w-[340px] h-full preserve-3d transition-transform duration-700 ease-in-out ${
                  activeSide === 'back' ? 'rotate-y-180' : ''
                }`}
              >
                <div className="absolute inset-0 backface-hidden flex items-center justify-center">
                  <GarmentRenderer
                    product={product}
                    color={selectedColor || undefined}
                    view="front"
                    className="w-full h-full"
                  />
                </div>
                <div className="absolute inset-0 backface-hidden rotate-y-180 flex items-center justify-center">
                  <GarmentRenderer
                    product={product}
                    color={selectedColor || undefined}
                    view="back"
                    className="w-full h-full"
                  />
                </div>
              </div>

              {/* DYNAMIC HANGING LEATHER COLOR TAGS ON THE RIGHT (Signature Editorial Reference) */}
              <div className="absolute top-4 right-1 sm:right-4 flex flex-col gap-2.5 z-30">
                {product.colors.map((c) => {
                  const isActive = selectedColor?.name === c.name;
                  return (
                    <div
                      key={c.name}
                      onClick={() => {
                        setSelectedColor(c);
                        setValidationError(null);
                      }}
                      className="group relative cursor-pointer flex flex-col items-center transition-transform hover:scale-110 active:scale-95"
                      title={`Switch to ${c.name}`}
                    >
                      {/* Hanging cord */}
                      <div className="w-[1px] h-4 sm:h-5 bg-gray-400 border-l border-dashed border-gray-400/80" />
                      {/* Hanging Leather/Kraft Tag */}
                      <div
                        className={`w-7 h-11 sm:w-9 sm:h-14 rounded-sm shadow-xl border flex flex-col items-center justify-between p-1 transition-all ${
                          isActive
                            ? 'border-white scale-105 ring-2 ring-[#C4151C]'
                            : 'border-[#333333] opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.hex === '#111113' || c.hex === '#161617' || c.hex === '#1C1C1E' ? '#181818' : c.hex }}
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-black/40 border border-white/20" />
                        <span
                          className={`text-[6.5px] sm:text-[7.5px] font-mono font-bold tracking-tighter uppercase writing-vertical -rotate-90 select-none ${
                            c.hex === '#EBE6DD' || c.hex === '#F0ECE1' ? 'text-black' : 'text-white'
                          }`}
                        >
                          {c.tagLabel}
                        </span>
                        <div className="w-1 h-1 rounded-full" style={{ backgroundColor: c.hex }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Color Swatch Selector Row */}
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#1C1C1C] z-10">
              <span className="text-xs font-mono text-[#888888] uppercase tracking-wider">
                AVAILABLE COLORWAYS:
              </span>
              <div className={`flex items-center gap-2.5 p-1 rounded-full transition-all ${
                !selectedColor && validationError ? 'ring-2 ring-red-500/80 bg-red-950/20' : ''
              }`}>
                {product.colors.map((c) => {
                  const isActive = selectedColor?.name === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c);
                        setValidationError(null);
                      }}
                      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono uppercase tracking-wider transition-all focus:outline-none ${
                        isActive
                          ? 'border-white bg-[#222222] text-white shadow-[0_0_15px_rgba(255,255,255,0.25)] ring-2 ring-white scale-105 font-bold'
                          : 'border-[#2E2E2E] bg-[#111111] text-[#888] hover:border-[#555] hover:text-white'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border border-black/40 shadow-inner flex items-center justify-center transition-transform ${
                          isActive ? 'scale-110 ring-1 ring-white' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Product Information & Purchase Form */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              {/* Header tags */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono tracking-widest text-[#C4151C] uppercase font-bold">
                  {product.categoryName}
                </span>
                <span className="text-[11px] font-mono tracking-wider text-green-400 bg-green-950/40 border border-green-800/40 px-2 py-0.5 rounded-full">
                  ● IN STOCK ({product.stock} UNITS)
                </span>
              </div>

              {/* Title */}
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-white uppercase tracking-tight">
                {product.name}
              </h2>

              {/* Rating & Reviews */}
              <div className="flex items-center gap-2 mt-2 text-xs font-mono text-[#A0A0A0]">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span>{product.rating}</span>
                <span className="text-gray-600">•</span>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="text-gray-400 hover:text-white underline"
                >
                  {product.reviewsCount} verified reviews
                </button>
              </div>

              {/* Price in INR */}
              <div className="flex items-baseline gap-3 mt-4">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-white">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.compareAtPrice && (
                  <span className="font-mono text-base text-[#666666] line-through">
                    ₹{product.compareAtPrice.toLocaleString('en-IN')}
                  </span>
                )}
                <span className="text-xs font-mono text-green-500 font-semibold">
                  Save {Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)}%
                </span>
              </div>

              {/* Size Selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono tracking-widest text-[#A0A0A0] uppercase font-bold">
                    SELECT SIZE (OVERSIZED FIT)
                  </span>
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-[#C4151C] hover:underline"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>SIZE GUIDE</span>
                  </button>
                </div>
                <div className={`grid grid-cols-5 gap-2 p-1 rounded-lg transition-all ${
                  !selectedSize && validationError ? 'ring-2 ring-red-500/80 bg-red-950/20' : ''
                }`}>
                  {product.sizes.map((size) => {
                    const isActive = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setValidationError(null);
                        }}
                        className={`py-2.5 text-xs font-mono font-bold uppercase rounded border transition-all focus:outline-none ${
                          isActive
                            ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.35)] scale-[1.04] ring-2 ring-white z-10'
                            : 'bg-[#141414] text-gray-300 border-[#2A2A2A] hover:border-gray-500 hover:text-white hover:bg-[#1A1A1A]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="mt-5 flex items-center justify-between border-y border-[#202020] py-3">
                <span className="text-xs font-mono text-[#A0A0A0] uppercase tracking-wider">
                  QUANTITY:
                </span>
                <div className="flex items-center gap-3 bg-[#141414] border border-[#2D2D2D] rounded px-3 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-gray-400 hover:text-white font-mono text-base px-1"
                  >
                    -
                  </button>
                  <span className="font-mono text-sm font-bold text-white w-6 text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="text-gray-400 hover:text-white font-mono text-base px-1"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Validation Warning Alert */}
              {validationError && (
                <div className="mt-4 p-3 bg-red-950/70 border border-red-500/80 rounded-lg text-red-200 text-xs font-mono flex items-center gap-2 animate-bounce shadow-lg">
                  <span className="text-base leading-none">⚠</span>
                  <span className="font-bold tracking-wide">{validationError}</span>
                </div>
              )}

              {/* Add to Cart Button */}
              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className={`w-full py-4 px-6 rounded text-xs font-mono uppercase tracking-widest font-bold flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-2xl ${
                    isAdded
                      ? 'bg-green-600 text-white'
                      : 'bg-[#C4151C] hover:bg-[#D91B22] text-white'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>ADDED TO BAG ✓</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>ADD TO BAG • ₹{(product.price * quantity).toLocaleString('en-IN')}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Tabs: Details, Fabric & GSM, Shipping, Reviews */}
              <div className="mt-6">
                <div className="flex border-b border-[#222222] text-[11px] font-mono uppercase tracking-wider">
                  <button
                    onClick={() => setActiveTab('details')}
                    className={`pb-2 mr-4 transition-colors relative ${
                      activeTab === 'details' ? 'text-white font-bold' : 'text-[#777] hover:text-gray-300'
                    }`}
                  >
                    Description
                    {activeTab === 'details' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C4151C]" />}
                  </button>
                  <button
                    onClick={() => setActiveTab('fabric')}
                    className={`pb-2 mr-4 transition-colors relative ${
                      activeTab === 'fabric' ? 'text-white font-bold' : 'text-[#777] hover:text-gray-300'
                    }`}
                  >
                    Fabric &amp; Care
                    {activeTab === 'fabric' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C4151C]" />}
                  </button>
                  <button
                    onClick={() => setActiveTab('shipping')}
                    className={`pb-2 mr-4 transition-colors relative ${
                      activeTab === 'shipping' ? 'text-white font-bold' : 'text-[#777] hover:text-gray-300'
                    }`}
                  >
                    Shipping
                    {activeTab === 'shipping' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C4151C]" />}
                  </button>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className={`pb-2 transition-colors relative ${
                      activeTab === 'reviews' ? 'text-white font-bold' : 'text-[#777] hover:text-gray-300'
                    }`}
                  >
                    Reviews ({PRODUCT_REVIEWS.length})
                    {activeTab === 'reviews' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C4151C]" />}
                  </button>
                </div>

                <div className="pt-3 text-xs text-[#999999] leading-relaxed max-h-36 overflow-y-auto pr-1">
                  {activeTab === 'details' && (
                    <div>
                      <p>{product.description}</p>
                      <ul className="mt-2 space-y-1">
                        {product.features.map((f, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-[#C4151C] mt-0.5">•</span>
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeTab === 'fabric' && (
                    <div className="space-y-2">
                      <p><strong className="text-white">Fabric:</strong> {product.fabric}</p>
                      <p><strong className="text-white">Weight:</strong> {product.weightGsm} GSM Heavyweight Loopback</p>
                      <p><strong className="text-white">Fit:</strong> {product.fit}</p>
                      <div className="mt-2 pt-2 border-t border-[#222]">
                        <span className="text-white block font-bold mb-1">Care Instructions:</span>
                        {product.care.map((c, i) => (
                          <div key={i} className="text-[#888]">• {c}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'shipping' && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-white font-semibold">
                        <Truck className="w-4 h-4 text-[#C4151C]" />
                        <span>All India Express Delivery (2–4 Business Days)</span>
                      </div>
                      <p>Orders dispatched within 24 hours in signature matte black garment dust bag.</p>
                      <div className="flex items-center gap-2 text-white font-semibold pt-1">
                        <RefreshCw className="w-4 h-4 text-[#C4151C]" />
                        <span>7-Day Hassle-Free Returns &amp; Exchanges</span>
                      </div>
                    </div>
                  )}

                  {activeTab === 'reviews' && (
                    <div className="space-y-3">
                      {PRODUCT_REVIEWS.map((rev) => (
                        <div key={rev.id} className="border-b border-[#1F1F1F] pb-2.5 last:border-0">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white">{rev.author}</span>
                            <span className="text-[10px] text-[#666]">{rev.date}</span>
                          </div>
                          <div className="flex items-center gap-1 text-amber-400 my-0.5">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-current" />
                            ))}
                            <span className="text-[10px] text-gray-400 ml-1">Size {rev.sizePurchased}</span>
                          </div>
                          <p className="text-[11px] text-[#888]">{rev.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Guaranteed Trust Badges */}
            <div className="mt-6 pt-4 border-t border-[#1C1C1C] flex items-center justify-between text-[10px] font-mono text-[#777]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-white" />
                <span>100% AUTHENTIC GARMENT</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-white" />
                <span>FREE SHIPPING OVER ₹1,999</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
