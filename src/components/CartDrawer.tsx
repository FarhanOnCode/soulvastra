import React, { useState, useEffect } from 'react';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  ArrowRight, 
  Tag, 
  Check, 
  AlertCircle,
  Truck,
  Plus,
  Minus
} from 'lucide-react';
import { CartItem, AppliedDiscount } from '../types';
import { api } from '../services/api';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  appliedDiscount?: AppliedDiscount | null;
  onApplyDiscount?: (discount: AppliedDiscount | null) => void;
  onUpdateQuantity: (id: string, newQty: number) => void;
  onRemoveItem: (id: string) => void;
  onProceedToCheckout: () => void;
  onOpenFullCart?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  appliedDiscount: controlledDiscount,
  onApplyDiscount,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onOpenFullCart
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const [couponCode, setCouponCode] = useState('');
  const [internalDiscount, setInternalDiscount] = useState<AppliedDiscount | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const appliedDiscount = controlledDiscount !== undefined ? controlledDiscount : internalDiscount;

  const setDiscount = (d: AppliedDiscount | null) => {
    if (onApplyDiscount) {
      onApplyDiscount(d);
    }
    setInternalDiscount(d);
  };

  if (!isOpen) return null;

  // Subtotal calculation
  const subtotal = items.reduce((sum, item) => sum + (item.price || item.product.price) * item.quantity, 0);
  const discountAmount = appliedDiscount ? Math.round((subtotal * appliedDiscount.percent) / 100) : 0;
  const freeShippingThreshold = 1999;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const shipping = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 0; // Free promotional express
  const total = subtotal - discountAmount + shipping;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setCouponLoading(true);
    try {
      const res = await api.validateCoupon(code, subtotal);
      if (res.valid) {
        setDiscount({ code: res.code, percent: res.percent });
        setCouponCode('');
      } else {
        setCouponError(res.error || 'Invalid code.');
      }
    } catch (err: any) {
      // Local fallback for quick preview coupons
      if (code === 'SOUL10') {
        setDiscount({ code: 'SOUL10', percent: 10 });
        setCouponCode('');
      } else if (code === 'LEGACY20') {
        setDiscount({ code: 'LEGACY20', percent: 20 });
        setCouponCode('');
      } else {
        setCouponError(err.message || 'Invalid coupon code. Try "SOUL10" or "LEGACY20".');
      }
    } finally {
      setCouponLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0A0A0A] border-l border-[#222222] shadow-2xl flex flex-col justify-between">
          
          {/* HEADER */}
          <div className="p-5 border-b border-[#1C1C1C] flex items-center justify-between bg-[#0E0E0E]">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#C4151C]" />
              <h2 className="font-editorial text-lg font-bold uppercase tracking-wider text-white">
                Shopping Bag ({items.reduce((s, it) => s + it.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* FREE SHIPPING PROGRESS BAR */}
          <div className="px-5 py-3 bg-[#111111] border-b border-[#1C1C1C] text-xs font-mono">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-gray-300 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#C4151C]" />
                {amountNeededForFreeShipping > 0 ? (
                  <span>Add <strong className="text-white">₹{amountNeededForFreeShipping.toLocaleString('en-IN')}</strong> for Free Priority Air Dispatch</span>
                ) : (
                  <span className="text-emerald-400 font-bold">✓ You've Unlocked Free Express Shipping!</span>
                )}
              </span>
              <span className="text-gray-500 text-[10px]">{progressPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#202020] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#8B0A0F] to-[#C4151C] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* ITEMS LIST */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-24 space-y-3">
                <div className="w-16 h-16 rounded-full bg-[#141414] border border-[#222] flex items-center justify-center mx-auto text-gray-600">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-editorial text-lg font-bold uppercase text-white">Your Bag is Empty</h3>
                <p className="text-xs font-mono text-gray-400 max-w-xs mx-auto">
                  Suspended garments on the rail are crafted in limited batches of 280–420 GSM loopback cotton.
                </p>
                <button
                  onClick={onClose}
                  className="mt-4 px-6 py-2.5 bg-[#C4151C] hover:bg-[#D91B22] text-white text-xs font-mono font-bold uppercase tracking-wider rounded-lg"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-3.5 bg-[#121212] border border-[#202020] rounded-xl relative group hover:border-[#333] transition-colors"
                >
                  {/* Thumbnail */}
                  <div className="w-20 h-24 bg-[#080808] border border-[#1A1A1A] rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center p-1">
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt={item.title} className="w-full h-full object-contain" />
                    ) : (
                      <ShoppingBag className="w-6 h-6 text-gray-600" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-editorial text-xs font-bold uppercase text-white truncate group-hover:text-[#C4151C] transition-colors">
                          {item.title}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-gray-500 hover:text-red-400 transition-colors p-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-gray-400">
                        <span className="px-1.5 py-0.5 bg-[#1C1C1C] border border-[#282828] rounded text-gray-300">
                          {item.size}
                        </span>
                        <span className="text-gray-500">•</span>
                        <span className="truncate">{item.color}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#1C1C1C]">
                      {/* Quantity Controls */}
                      <div className="flex items-center border border-[#2D2D2D] rounded-lg bg-[#0C0C0C]">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-1 text-gray-400 hover:text-white transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-1 text-gray-400 hover:text-white transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-xs font-mono font-bold text-white">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* FOOTER & CHECKOUT SUMMARY */}
          {items.length > 0 && (
            <div className="p-5 border-t border-[#1C1C1C] bg-[#0E0E0E] space-y-4">
              
              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="space-y-1.5 text-xs font-mono">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="ENTER PROMO CODE (e.g. SOUL10)"
                      className="w-full bg-[#141414] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white uppercase placeholder-gray-600 focus:outline-none focus:border-[#C4151C] text-[11px]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={couponLoading || !couponCode.trim()}
                    className="px-4 py-2 bg-[#202020] hover:bg-[#2A2A2A] border border-[#333] text-gray-200 hover:text-white rounded-lg uppercase tracking-wider font-bold transition-all disabled:opacity-40 text-[11px]"
                  >
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>

                {appliedDiscount && (
                  <div className="flex items-center justify-between text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-1 rounded">
                    <span>Code <strong className="font-bold">{appliedDiscount.code}</strong> applied (-{appliedDiscount.percent}%)</span>
                    <button
                      type="button"
                      onClick={() => setDiscount(null)}
                      className="text-gray-400 hover:text-white text-[10px] underline ml-2"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {couponError && (
                  <p className="text-[10px] text-red-400 font-mono">⚠ {couponError}</p>
                )}
              </form>

              {/* Price Calculation Breakdown */}
              <div className="space-y-1.5 text-xs font-mono border-t border-[#1C1C1C] pt-3">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                {appliedDiscount && (
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Discount ({appliedDiscount.percent}%)</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-400">
                  <span>Express Shipping</span>
                  <span className="text-emerald-400 font-bold">FREE</span>
                </div>

                <div className="flex justify-between text-white font-bold text-base pt-2 border-t border-[#1C1C1C]">
                  <span>TOTAL ESTIMATE</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Checkout Action Buttons */}
              <div className="space-y-2">
                <button
                  onClick={() => {
                    onClose();
                    onProceedToCheckout();
                  }}
                  className="btn-sheen w-full py-4 bg-[#C4151C] hover:bg-[#D91B22] text-white font-mono font-bold text-xs uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 shadow-2xl transition-all active:scale-98"
                >
                  <span>PROCEED TO CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {onOpenFullCart && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenFullCart();
                    }}
                    className="w-full py-2.5 bg-[#141418] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white font-mono text-[11px] uppercase tracking-wider rounded-lg transition-colors"
                  >
                    View Full Bag Page (/cart)
                  </button>
                )}
              </div>

              {/* Bonkers Corner Style Trust & Prepaid Banner */}
              <div className="space-y-2 pt-1 text-[10px] font-mono text-center">
                <div className="p-2 rounded bg-[#161616] border border-[#262626] text-amber-300 font-bold flex items-center justify-center gap-1.5">
                  <span>⚡ EXTRA 5% INSTANT OFF ON ALL PREPAID (UPI / CARDS)</span>
                </div>
                <div className="flex items-center justify-center gap-3 text-gray-500">
                  <span>🔒 256-Bit SSL</span>
                  <span>•</span>
                  <span>🔄 7-Day Exchange</span>
                  <span>•</span>
                  <span>🚚 2–4 Day Air Delivery</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
