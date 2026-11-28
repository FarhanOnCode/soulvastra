import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  RotateCw, 
  Maximize2, 
  ShoppingBag, 
  Check, 
  SlidersHorizontal,
  LayoutGrid,
  X,
  Sparkles
} from 'lucide-react';
import { Product, ProductColor, ProductCategory, CategoryItem, CatalogSettings } from '../types';
import { GarmentRenderer } from './GarmentRenderer';
import { isProductOutOfStock, isSizeBlocked } from '../utils/inventory';

interface ProductRailProps {
  products: Product[];
  categories?: CategoryItem[];
  catalogSettings?: CatalogSettings | null;
  currentCategory: ProductCategory;
  onSelectCategory: (category: ProductCategory) => void;
  onOpenProductDetail: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
}

interface ProductGridCardProps {
  product: Product;
  onOpenDetail: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
}

const ProductGridCard: React.FC<ProductGridCardProps> = ({
  product,
  onOpenDetail,
  onAddToCart
}) => {
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    setSelectedColor(null);
    setSelectedSize('');
    setValidationError(null);
  }, [product.id]);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedSize || !selectedColor) {
      setValidationError(
        !selectedSize && !selectedColor
          ? 'Choose size & color'
          : !selectedSize
            ? 'Select your size'
            : 'Select colorway'
      );
      return;
    }
    setValidationError(null);
    const thumb = activeSide === 'back' && product.backImage 
      ? product.backImage 
      : (product.frontImage || '');
    onAddToCart(product, selectedSize, selectedColor.name, 1, thumb);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1600);
  };

  return (
    <div className="group relative bg-[#0D0D0D] border border-[#222222] hover:border-[#383838] rounded-xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
      {/* Top badges */}
      <div className="flex items-center justify-between mb-3 z-10">
        <span className="text-[10px] font-mono tracking-widest text-[#C4151C] uppercase font-bold bg-[#141414] border border-[#282828] px-2 py-0.5 rounded">
          {product.categoryName}
        </span>
        <div className="flex items-center gap-1.5">
          {product.compareAtPrice && (
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-1.5 py-0.5 rounded font-bold">
              SAVE {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}%
            </span>
          )}
          <span className="text-[10px] font-mono text-gray-400">
            {product.weightGsm} GSM
          </span>
        </div>
      </div>

      {/* Garment Image Stage with front/back toggle */}
      <div 
        onClick={onOpenDetail}
        className="relative w-full h-[280px] sm:h-[300px] bg-[#070707] rounded-lg border border-[#1A1A1A] p-4 flex items-center justify-center cursor-pointer overflow-hidden group-hover:border-[#333] transition-colors"
      >
        <GarmentRenderer
          product={product}
          color={selectedColor || undefined}
          view={activeSide}
          showPriceTag={false}
          className="w-full h-full transform group-hover:scale-105 transition-transform duration-300"
        />

        {/* Front / Back Toggle Badge */}
        {product.backImage && (
          <div className="absolute top-2.5 right-2.5 z-20 flex gap-1 bg-[#141414]/90 backdrop-blur-sm border border-[#2D2D2D] p-0.5 rounded-full">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSide('front');
              }}
              className={`px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider rounded-full transition-colors ${
                activeSide === 'front' ? 'bg-white text-black font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              FRONT
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSide('back');
              }}
              className={`px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider rounded-full transition-colors ${
                activeSide === 'back' ? 'bg-white text-black font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              BACK
            </button>
          </div>
        )}

        {/* Quick View Hover Pill */}
        <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 backdrop-blur-sm p-1.5 rounded-full border border-white/20 text-white shadow-lg">
          <Maximize2 className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Product Details & Variant Controls */}
      <div className="mt-4 flex flex-col gap-3">
        {/* Title & Price */}
        <div>
          <h3 
            onClick={onOpenDetail}
            className="font-editorial text-sm font-bold text-white uppercase tracking-wider group-hover:text-[#C4151C] transition-colors cursor-pointer truncate"
          >
            {product.name}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-sm font-bold text-white">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.compareAtPrice && (
              <span className="font-mono text-xs text-[#666666] line-through">
                ₹{product.compareAtPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>

        {/* INTERACTIVE COLOR VARIANT SELECTOR */}
        <div className="flex items-center justify-between pt-2 border-t border-[#1C1C1C]">
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">
            COLOR: <strong className="text-gray-200">{selectedColor ? selectedColor.name : 'CHOOSE'}</strong>
          </span>
          <div className={`flex items-center gap-1.5 p-0.5 rounded-full transition-all ${
            !selectedColor && validationError ? 'ring-2 ring-red-500/80 bg-red-950/20' : ''
          }`}>
            {product.colors.map((c) => {
              const isActive = selectedColor?.name === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedColor(c);
                    setValidationError(null);
                  }}
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all focus:outline-none ${
                    isActive 
                      ? 'border-white ring-2 ring-white scale-110 shadow-lg' 
                      : 'border-[#333] opacity-75 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              );
            })}
          </div>
        </div>

        {/* INTERACTIVE SIZING SELECTOR */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">
            SIZE:
          </span>
          <div className={`flex items-center gap-1 p-0.5 rounded transition-all ${
            !selectedSize && validationError ? 'ring-2 ring-red-500/80 bg-red-950/20' : ''
          }`}>
            {product.sizes.map((size) => {
              const blocked = isSizeBlocked(product, size);
              const isActive = selectedSize === size && !blocked;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={blocked}
                  title={blocked ? `Size ${size} is out of stock` : `Select size ${size}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (blocked) return;
                    setSelectedSize(size);
                    setValidationError(null);
                  }}
                  className={`w-7 h-6 text-[10px] font-mono uppercase rounded border transition-all focus:outline-none ${
                    blocked
                      ? 'bg-[#0A0A0C] text-zinc-600 border-zinc-800 line-through opacity-45 cursor-not-allowed'
                      : isActive
                      ? 'bg-white text-black font-bold border-white shadow-md scale-105 ring-1 ring-white'
                      : 'bg-[#141414] text-gray-400 border-[#262626] hover:border-gray-500 hover:text-white'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Validation Warning Alert */}
        {validationError && (
          <div className="mt-1 p-1.5 bg-red-950/60 border border-red-500/70 rounded text-[11px] font-mono text-red-200 text-center animate-pulse">
            ⚠ {validationError}
          </div>
        )}

        {/* ADD TO CART ACTION BUTTON */}
        <button
          type="button"
          disabled={isProductOutOfStock(product)}
          onClick={handleAdd}
          className={`w-full mt-2 py-2.5 px-3 rounded text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 border ${
            isProductOutOfStock(product)
              ? 'bg-zinc-900 text-rose-300 border-rose-500/40 cursor-not-allowed'
              : isAdded
              ? 'bg-emerald-600 text-white border-emerald-500'
              : 'bg-[#C4151C] hover:bg-[#D91B22] text-white border-[#C4151C]/60 hover:shadow-[0_4px_16px_rgba(196,21,28,0.4)]'
          }`}
        >
          {isProductOutOfStock(product) ? (
            <span>OUT OF STOCK</span>
          ) : isAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>ADDED TO BAG ✓</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>ADD TO CART</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface HangerItemProps {
  product: Product;
  index: number;
  totalProducts: number;
  isActive: boolean;
  isDimmed: boolean;
  onHover: () => void;
  onLeave: () => void;
  onFocus: () => void;
  onBlur: (e: React.FocusEvent<HTMLDivElement>) => void;
  onOpenDetail: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  hasDragged?: () => boolean;
}

const HangerItem: React.FC<HangerItemProps> = ({
  product,
  index,
  totalProducts,
  isActive,
  isDimmed,
  onHover,
  onLeave,
  onFocus,
  onBlur,
  onOpenDetail,
  onAddToCart,
  hasDragged
}) => {

  return (
    <div
      id={`hanger-item-${product.id}`}
      tabIndex={0}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      onClick={() => {
        if (hasDragged && hasDragged()) return;
        onOpenDetail();
      }}
      className="hanger-3d-item group relative flex flex-col items-center flex-shrink-0 select-none cursor-pointer focus:outline-none"
      style={{ 
        width: '240px',
        marginLeft: index === 0 ? '0px' : '-20px',
        zIndex: isActive ? 40 : (totalProducts - index),
        opacity: isDimmed ? 0.45 : 1,
        filter: isDimmed ? 'brightness(0.7) blur(0.2px)' : 'brightness(1)',
        transition: 'opacity 300ms ease, filter 300ms ease'
      }}
      aria-label={`${product.name}, Price: ₹${product.price}`}
    >
      {/* Subtle Halo Spotlight on active item */}
      <div
        className={`absolute inset-0 -top-8 rounded-full bg-white/5 filter blur-xl transition-opacity duration-300 pointer-events-none ${
          isActive ? 'opacity-100 scale-125' : 'opacity-0'
        }`}
      />

      {/* 3D HANGING GARMENT BODY */}
      <div
        className="hanger-3d-garment relative w-full h-[330px] sm:h-[380px] flex items-center justify-center"
        style={{
          transform: isActive 
            ? 'rotateY(0deg) scale(1.08) translateZ(45px) translateY(-10px)' 
            : 'rotateY(-36deg) scale(0.92) translateZ(0px)',
          transformOrigin: '50% 28px',
          willChange: 'transform',
          transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        <div
          className={`absolute inset-0 rounded-lg pointer-events-none transition-opacity duration-300 ${
            isActive ? 'opacity-0' : 'opacity-40'
          }`}
          style={{
            background: 'linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 65%)'
          }}
        />

        <GarmentRenderer
          product={product}
          view="front"
          showPriceTag={true}
          isHovered={isActive}
          className="w-full h-full"
        />
      </div>

      {/* METADATA & CONTROLS (Directly beneath the garment) */}
      <div className={`mt-3 text-center w-full px-2 transition-all duration-300 ${
        isActive ? 'opacity-100 scale-105 z-20' : 'opacity-75 hover:opacity-100'
      }`}>
        <span className="text-[10px] font-mono tracking-widest text-[#888888] uppercase block truncate max-w-[190px] mx-auto">
          {product.categoryName}
        </span>
        <h3 className="font-editorial text-xs sm:text-sm font-bold text-white tracking-wider uppercase mt-0.5 group-hover:text-[#C4151C] transition-colors truncate max-w-[190px] mx-auto">
          {product.name}
        </h3>

        {/* Price display - kept visible at all times */}
        <div className="flex items-center justify-center gap-2 mt-1">
          <span className="font-mono text-xs sm:text-sm font-bold text-white">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.compareAtPrice && (
            <span className="font-mono text-[11px] text-[#666666] line-through">
              ₹{product.compareAtPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* ACTIVE HOVER PILL: Inspect Piece & Colors */}
        <div
          className={`mt-2 flex items-center justify-center transition-all duration-300 ${
            isActive
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-1 pointer-events-none'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#181818] hover:bg-[#252525] border border-[#333333] hover:border-white/50 rounded-full text-[10px] font-mono text-gray-200 hover:text-white tracking-wider uppercase shadow-xl transition-all">
            <span>Inspect &amp; Order</span>
            <span className="text-[#C4151C] font-bold">→</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export const ProductRail: React.FC<ProductRailProps> = ({
  products,
  categories: dynamicCategories,
  catalogSettings,
  currentCategory,
  onSelectCategory,
  onOpenProductDetail,
  onAddToCart
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Active / Focused Product on the rail (Only one faces the camera at a time)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'rail' | 'grid'>('rail');
  const [railStyle, setRailStyle] = useState<'curved' | 'straight'>(() => {
    return catalogSettings?.railStyle || 'straight';
  });

  const activeIndex = hoveredIndex !== null ? hoveredIndex : focusedIndex;

  // Sync railStyle with catalogSettings
  useEffect(() => {
    if (catalogSettings?.railStyle) {
      setRailStyle(catalogSettings.railStyle);
    }
  }, [catalogSettings?.railStyle]);

  // Physics Scroll State
  const [scrollProgress, setScrollProgress] = useState(0);
  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const scrollRafId = useRef<number | null>(null);

  // Dragging State
  const isDragging = useRef(false);
  const hasDraggedRef = useRef(false);
  const startX = useRef(0);
  const startScroll = useRef(0);
  const lastX = useRef(0);
  const lastTime = useRef(0);
  const velocity = useRef(0);

  // Update progress bar
  const updateProgress = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      setScrollProgress(scrollLeft / maxScroll);
    } else {
      setScrollProgress(0);
    }
  }, []);

  // Smooth Momentum Lerp Engine (60 FPS Butter-Smooth)
  const startSmoothLerp = useCallback(() => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    const tick = () => {
      const container = containerRef.current;
      if (!container) {
        isAnimatingRef.current = false;
        return;
      }

      const maxScroll = container.scrollWidth - container.clientWidth;
      targetScrollRef.current = Math.max(0, Math.min(maxScroll, targetScrollRef.current));

      const diff = targetScrollRef.current - currentScrollRef.current;

      if (Math.abs(diff) < 0.35) {
        currentScrollRef.current = targetScrollRef.current;
        container.scrollLeft = targetScrollRef.current;
        updateProgress();
        isAnimatingRef.current = false;
        return;
      }

      // Smooth damping ease (0.12 = fluid luxury feel)
      currentScrollRef.current += diff * 0.12;
      container.scrollLeft = currentScrollRef.current;
      updateProgress();

      scrollRafId.current = requestAnimationFrame(tick);
    };

    scrollRafId.current = requestAnimationFrame(tick);
  }, [updateProgress]);

  // Wheel horizontal translation with spring interpolation
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Initialize current coordinates
    currentScrollRef.current = container.scrollLeft;
    targetScrollRef.current = container.scrollLeft;

    const onWheel = (e: WheelEvent) => {
      // 1. If user holds Shift or swipes horizontally on trackpad:
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
        const maxScroll = container.scrollWidth - container.clientWidth;
        if (maxScroll > 0) {
          e.preventDefault();
          targetScrollRef.current += delta * 1.4;
          startSmoothLerp();
        }
        return;
      }

      // 2. Standard vertical mouse wheel:
      // Allow natural vertical document scrolling so user is never trapped!
    };

    container.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', onWheel);
      if (scrollRafId.current) cancelAnimationFrame(scrollRafId.current);
    };
  }, [startSmoothLerp]);

  // Pointer Dragging with Inertia
  const handlePointerDown = (e: React.PointerEvent) => {
    const container = containerRef.current;
    if (!container) return;

    // Prevent pointer capture from intercepting buttons, links, and input elements
    const target = e.target as HTMLElement | null;
    if (
      target?.closest('button') || 
      target?.closest('a') || 
      target?.closest('input') || 
      target?.closest('select') || 
      target?.closest('[role="button"]')
    ) {
      return;
    }

    isDragging.current = true;
    hasDraggedRef.current = false;
    startX.current = e.clientX;
    startScroll.current = container.scrollLeft;
    currentScrollRef.current = container.scrollLeft;
    targetScrollRef.current = container.scrollLeft;
    lastX.current = e.clientX;
    lastTime.current = performance.now();
    velocity.current = 0;

    if (scrollRafId.current) {
      cancelAnimationFrame(scrollRafId.current);
      isAnimatingRef.current = false;
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !containerRef.current) return;
    const dx = e.clientX - startX.current;
    if (!hasDraggedRef.current && Math.abs(dx) > 6) {
      hasDraggedRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
    }
    if (!hasDraggedRef.current) return;

    const newPos = startScroll.current - dx * 1.25;

    containerRef.current.scrollLeft = newPos;
    currentScrollRef.current = newPos;
    targetScrollRef.current = newPos;
    updateProgress();

    const now = performance.now();
    const dt = now - lastTime.current;
    if (dt > 10) {
      velocity.current = (e.clientX - lastX.current) / dt;
      lastX.current = e.clientX;
      lastTime.current = now;
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    isDragging.current = false;

    try {
      if (hasDraggedRef.current) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

    // Apply coasting momentum only if user actually dragged
    if (hasDraggedRef.current && Math.abs(velocity.current) > 0.15) {
      targetScrollRef.current -= velocity.current * 320;
      startSmoothLerp();
    }
  };

  // Scroll buttons
  const scrollStep = (direction: 'left' | 'right') => {
    if (!containerRef.current) return;
    const offset = direction === 'left' ? -420 : 420;
    targetScrollRef.current += offset;
    startSmoothLerp();
  };

  // Direct Add To Cart from the hanging rail using existing cart system
  const handleDirectAddToCart = (product: Product) => {
    const defaultSize = product.sizes?.[0] || 'L';
    const defaultColor = product.defaultColor || product.colors?.[0]?.name || 'Standard';
    const thumb = product.frontImage || '';
    onAddToCart(product, defaultSize, defaultColor, 1, thumb);

    setJustAddedId(product.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1600);
  };



  // Dynamic or default categories
  const categories: { id: ProductCategory; label: string }[] = dynamicCategories && dynamicCategories.length > 0
    ? dynamicCategories.map(c => ({ id: c.slug, label: c.name }))
    : [
        { id: 'all', label: 'All Items' },
        { id: 'oversized-tees', label: 'Oversized Tees' },
        { id: 'graphic-tees', label: 'Graphic Tees' },
        { id: 'hoodies', label: 'Heavy Hoodies' },
        { id: 'sweatshirts', label: 'Sweatshirts' },
        { id: 'essentials', label: 'Street Essentials' },
      ];

  const filteredProducts = currentCategory === 'all' 
    ? products 
    : products.filter(p => p.category === currentCategory);

  const headingText = catalogSettings?.heading || 'The Collection Rail';
  const subtitleText = catalogSettings?.subtitle || 'INTERACTIVE CLOTHING RAIL';
  const descriptionText = catalogSettings?.description || 'Crafted in heavyweight loopback. Made to endure.';

  return (
    <section 
      id="catalog-rail" 
      className="relative py-14 sm:py-22 bg-[#060608] border-b border-white/[0.06] overflow-hidden select-none"
      style={{ contain: 'layout style' }}
    >
      
      {/* SECTION HEADER & CONTROL BAR */}
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10 mb-6 sm:mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#222222] pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-mono tracking-widest text-[#C4151C] uppercase font-bold">
                {subtitleText}
              </span>
              <span className="text-gray-600">•</span>
              <span className="text-[11px] font-mono tracking-widest text-[#888888] uppercase">
                {filteredProducts.length} ARTICLES SUSPENDED
              </span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold tracking-tight text-white uppercase">
              {headingText}
            </h2>
          </div>

          {/* Category Filter Pills & View Switcher */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1 bg-[#101010] p-1 rounded-full border border-[#222222] overflow-x-auto max-w-full">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3.5 py-1 text-[11px] font-mono uppercase tracking-wider rounded-full transition-all whitespace-nowrap focus:outline-none ${
                    currentCategory === cat.id
                      ? 'bg-[#C4151C] text-white font-bold shadow-md'
                      : 'text-[#888888] hover:text-white hover:bg-white/5'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* View Mode Toggle: RAIL vs GRID */}
            <div className="flex items-center gap-1 bg-[#101010] p-1 rounded-full border border-[#222222]">
              <button
                type="button"
                onClick={() => setViewMode('rail')}
                className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider rounded-full transition-all flex items-center gap-1.5 focus:outline-none ${
                  viewMode === 'rail'
                    ? 'bg-[#C4151C] text-white font-bold shadow-md'
                    : 'text-[#888888] hover:text-white'
                }`}
                title="Switch to Suspended Clothing Rail view"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>RAIL</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider rounded-full transition-all flex items-center gap-1.5 focus:outline-none ${
                  viewMode === 'grid'
                    ? 'bg-[#C4151C] text-white font-bold shadow-md'
                    : 'text-[#888888] hover:text-white'
                }`}
                title="Switch to Product Grid view"
              >
                <LayoutGrid className="w-3 h-3" />
                <span>GRID</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* VIEW CONDITIONAL: GRID VIEW vs RAIL VIEW */}
      {viewMode === 'grid' ? (
        <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10 py-8 animate-fadeIn">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 2xl:gap-7">
            {filteredProducts.map((product) => (
              <ProductGridCard
                key={product.id}
                product={product}
                onOpenDetail={() => onOpenProductDetail(product)}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </div>
      ) : (
        /* THE MAIN RAIL STAGE */
        <div className="relative w-full py-8 sm:py-14 min-h-[580px] sm:min-h-[640px] flex items-center">
        
        {/* CONTINUOUS PHYSICAL CLOTHING ROD ACROSS THE RACK */}
        <div className="absolute top-[80px] sm:top-[88px] left-0 right-0 pointer-events-none z-10 flex items-center">
          {/* Left Wall Mounting Flange */}
          <div className="w-5 h-10 bg-gradient-to-r from-[#111] via-[#222] to-[#383838] border-r border-[#48484A] shadow-2xl flex-shrink-0" />
          
          {/* Brushed Stainless Steel / Dark Chrome Clothing Rod */}
          <div className="w-full h-[7px] bg-gradient-to-b from-[#8E8E93] via-[#48484A] to-[#1C1C1E] shadow-[0_6px_20px_rgba(0,0,0,0.95)] relative">
            {/* Top Specular Line (Metallic shine) */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-white/30 via-white/70 to-white/30" />
            {/* Soft Drop Shadow under the rod */}
            <div className="absolute top-[7px] left-0 right-0 h-4 bg-gradient-to-b from-black/70 to-transparent pointer-events-none" />
          </div>

          {/* Right Wall Mounting Flange */}
          <div className="w-5 h-10 bg-gradient-to-l from-[#111] via-[#222] to-[#383838] border-l border-[#48484A] shadow-2xl flex-shrink-0" />
        </div>

        {/* LEFT / RIGHT NAV ARROW BUTTONS */}
        <button
          onClick={() => scrollStep('left')}
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-[#111111]/90 hover:bg-[#222222] border border-[#333333] text-white shadow-2xl backdrop-blur-md transition-all active:scale-95 group focus:outline-none"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
        </button>

        <button
          onClick={() => scrollStep('right')}
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-[#111111]/90 hover:bg-[#222222] border border-[#333333] text-white shadow-2xl backdrop-blur-md transition-all active:scale-95 group focus:outline-none"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
        </button>

        {/* HORIZONTAL RAIL TRACK CONTAINER */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full overflow-x-hidden no-scrollbar cursor-grab active:cursor-grabbing px-8 sm:px-24 opacity-100 transition-opacity duration-300"
          style={{ 
            touchAction: 'pan-y',
            contain: 'layout style',
            willChange: 'scroll-position'
          }}
        >
          <div
            ref={trackRef}
            className="inline-flex items-start pt-10 sm:pt-12 pb-16 px-6 sm:px-12"
            style={{ 
              perspective: '1200px',
              perspectiveOrigin: '50% 25%'
            }}
          >
            {filteredProducts.map((product, index) => (
              <HangerItem
                key={product.id}
                product={product}
                index={index}
                totalProducts={filteredProducts.length}
                isActive={activeIndex === index}
                isDimmed={activeIndex !== null && activeIndex !== index}
                onHover={() => setHoveredIndex(index)}
                onLeave={() => setHoveredIndex(null)}
                onFocus={() => setFocusedIndex(index)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setFocusedIndex(null);
                  }
                }}
                onOpenDetail={() => onOpenProductDetail(product)}
                onAddToCart={onAddToCart}
                hasDragged={() => hasDraggedRef.current}
              />
            ))}
          </div>
        </div>
      </div>
      )}

      {/* ========================================================
          BOTTOM RAIL CONTROLS & SCRUBBER (from d2.mp4 reference!)
      ======================================================== */}
      {viewMode === 'rail' && (
        <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10 mt-4 sm:mt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#777777] border-t border-[#1C1C1C] pt-5">
            
            {/* Left hint & quick active product tag */}
            <div className="flex items-center gap-2 text-left w-full sm:w-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C4151C]" />
              <span>Hover a piece to turn forward • Click to inspect &amp; flip</span>
            </div>

            {/* Center: Draggable / Clickable Progress Scrubber Bar */}
            <div className="w-full sm:w-64 flex items-center gap-3">
              <span className="text-[10px]">01</span>
              <div
                onClick={(e) => {
                  if (!containerRef.current) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const ratio = clickX / rect.width;
                  const max = containerRef.current.scrollWidth - containerRef.current.clientWidth;
                  targetScrollRef.current = max * ratio;
                  startSmoothLerp();
                }}
                className="flex-1 h-1 bg-[#1F1F1F] rounded-full overflow-hidden cursor-pointer relative"
              >
                <div
                  className="h-full bg-gradient-to-r from-gray-300 via-white to-[#C4151C] transition-all duration-100 rounded-full"
                  style={{ width: `${Math.max(10, scrollProgress * 100)}%` }}
                />
              </div>
              <span className="text-[10px]">0{filteredProducts.length}</span>
            </div>

            {/* Right signature quote */}
            <div className="hidden md:flex items-center gap-3 text-right">
              <span>{descriptionText}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
