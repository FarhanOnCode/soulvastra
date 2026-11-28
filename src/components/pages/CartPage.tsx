import React, { useState } from 'react';
import { ShoppingBag, Trash2, Plus, Minus, Truck, ArrowRight } from 'lucide-react';
import { CartItem, AppliedDiscount, Product } from '../../types';
import { api } from '../../services/api';
import { PageShell } from './PageShell';
import { ProductCard } from '../ProductCard';

interface CartPageProps {
  items: CartItem[];
  allProducts: Product[];
  appliedDiscount: AppliedDiscount | null;
  wishlistIds: string[];
  onApplyDiscount: (discount: AppliedDiscount | null) => void;
  onUpdateQuantity: (id: string, newQty: number) => void;
  onRemoveItem: (id: string) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onNavigate: (path: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  items,
  allProducts,
  appliedDiscount,
  wishlistIds,
  onApplyDiscount,
  onUpdateQuantity,
  onRemoveItem,
  onAddToCart,
  onQuickView,
  onToggleWishlist,
  onNavigate,
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + (item.price || item.product.price) * item.quantity, 0);
  const discountAmount = appliedDiscount ? Math.round((subtotal * appliedDiscount.percent) / 100) : 0;
  const freeThreshold = 1999;
  const needed = Math.max(0, freeThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeThreshold) * 100));
  const total = subtotal - discountAmount;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setCouponLoading(true);
    try {
      const res = await api.validateCoupon(code, subtotal);
      if (res.valid) {
        onApplyDiscount({ code: res.code, percent: res.percent });
        setCouponCode('');
      } else {
        setCouponError(res.error || 'Invalid coupon code.');
      }
    } catch {
      if (code === 'SOUL10') {
        onApplyDiscount({ code: 'SOUL10', percent: 10 });
        setCouponCode('');
      } else if (code === 'LEGACY20') {
        onApplyDiscount({ code: 'LEGACY20', percent: 20 });
        setCouponCode('');
      } else {
        setCouponError('Invalid coupon code. Try "SOUL10" or "LEGACY20".');
      }
    } finally {
      setCouponLoading(false);
    }
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const cartIds = new Set(items.map((it) => it.product?.id));
  const recommendations = allProducts.filter((p) => p.isPublished !== false && !cartIds.has(p.id)).slice(0, 4);

  return (
    <PageShell
      badge="ATELIER SHOPPING BAG"
      title={`Your Bag (${items.reduce((s, it) => s + it.quantity, 0)})`}
      subtitle="Review sizing, apply VIP archive codes, and proceed to encrypted checkout."
      breadcrumbs={[{ label: 'Shopping Bag' }]}
      onNavigate={onNavigate}
    >
      {items.length === 0 ? (
        <div className="studio-card p-12 sm:p-16 text-center rounded-2xl space-y-4 mb-12">
          <ShoppingBag className="w-12 h-12 text-zinc-700 mx-auto" />
          <h2 className="font-editorial text-2xl font-bold uppercase text-white">Your Shopping Bag Is Empty</h2>
          <p className="text-xs font-mono text-zinc-400 max-w-md mx-auto">
            Heavyweight 280–420 GSM drops are milled in small batches. Browse the latest release below.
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-14">
          {/* Bag Items */}
          <div className="lg:col-span-8 space-y-4">
            <div className="studio-card p-4 rounded-xl text-xs font-mono space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-zinc-300">
                  <Truck className="w-4 h-4 text-[#E11D26]" />
                  {needed > 0 ? (
                    <span>Add <strong className="text-white">₹{needed.toLocaleString('en-IN')}</strong> for Free Express Air Dispatch</span>
                  ) : (
                    <span className="text-emerald-400 font-bold">Free Express Pan-India Air Shipping Unlocked</span>
                  )}
                </span>
                <span className="text-zinc-500">{progressPercent}%</span>
              </div>
              <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#8B0A0F] to-[#E11D26] transition-all duration-500" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>

            {items.map((item) => (
              <div key={item.id} className="studio-card p-4 sm:p-5 rounded-2xl flex gap-4 sm:gap-5 items-center">
                <a
                  href={`/products/${item.product?.slug || item.product?.id}`}
                  onClick={(e) => handleLink(e, `/products/${item.product?.slug || item.product?.id}`)}
                  className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl bg-[#0B0B0F] border border-white/10 overflow-hidden shrink-0 flex items-center justify-center p-1"
                >
                  {item.thumbnail ? (
                    <img src={item.thumbnail} alt={item.title} className="w-full h-full object-contain" />
                  ) : (
                    <ShoppingBag className="w-6 h-6 text-zinc-600" />
                  )}
                </a>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={`/products/${item.product?.slug || item.product?.id}`}
                      onClick={(e) => handleLink(e, `/products/${item.product?.slug || item.product?.id}`)}
                      className="font-editorial text-sm sm:text-base font-bold uppercase text-white hover:text-[#E11D26] truncate transition-colors"
                    >
                      {item.title}
                    </a>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="text-zinc-500 hover:text-rose-400 p-1 transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-400">
                    <span className="px-2 py-0.5 bg-[#121216] border border-white/10 rounded text-white font-bold">{item.size}</span>
                    <span>•</span>
                    <span>{item.color}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-white/15 rounded-lg bg-[#0B0B0F]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        className="px-2.5 py-1.5 text-zinc-400 hover:text-white"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-mono font-bold text-white">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        className="px-2.5 py-1.5 text-zinc-400 hover:text-white"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="font-mono text-sm sm:text-base font-bold text-white">
                      ₹{((item.price || item.product.price) * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4 studio-card p-6 rounded-2xl h-fit space-y-5 text-xs font-mono">
            <h2 className="font-editorial text-xl font-bold uppercase text-white pb-3 border-b border-white/10">
              Order Summary
            </h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="PROMO CODE (SOUL10)"
                  className="flex-1 bg-[#121216] border border-white/15 rounded-lg px-3 py-2.5 text-white uppercase placeholder-zinc-600 focus:outline-none focus:border-[#C4151C]"
                />
                <button
                  type="submit"
                  disabled={couponLoading || !couponCode.trim()}
                  className="px-4 py-2.5 bg-[#1B1B22] hover:bg-[#252530] border border-white/15 text-white font-bold uppercase rounded-lg disabled:opacity-40"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
              {appliedDiscount && (
                <div className="flex items-center justify-between text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2.5 py-1.5 rounded">
                  <span>{appliedDiscount.code} (-{appliedDiscount.percent}%) applied</span>
                  <button type="button" onClick={() => onApplyDiscount(null)} className="underline text-zinc-300">
                    Remove
                  </button>
                </div>
              )}
              {couponError && <p className="text-rose-400">{couponError}</p>}
            </form>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {appliedDiscount && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Discount ({appliedDiscount.percent}%)</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Express Air Shipping</span>
                <span className="text-emerald-400 font-bold">FREE</span>
              </div>
              <div className="flex justify-between text-white font-bold text-base pt-3 border-t border-white/10">
                <span>TOTAL ESTIMATE</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <a
              href="/checkout"
              onClick={(e) => handleLink(e, '/checkout')}
              className="btn-sheen w-full py-4 bg-[#C4151C] hover:bg-[#E11D26] text-white font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* Pair With Recommendations */}
      {recommendations.length > 0 && (
        <div className="space-y-5">
          <h2 className="font-editorial text-xl sm:text-2xl font-bold uppercase text-white">Complete The Fit</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 2xl:gap-7">
            {recommendations.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onOpenDetail={(p) => onNavigate(`/products/${p.slug || p.id}`)}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                isInWishlist={wishlistIds.includes(prod.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
};
