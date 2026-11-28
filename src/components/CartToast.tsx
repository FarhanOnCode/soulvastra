import React, { useEffect, useState } from 'react';
import { ShoppingBag, Check, X, ArrowRight } from 'lucide-react';
import { CartToastInfo } from '../types';

interface CartToastProps {
  toast: CartToastInfo | null;
  onClose: () => void;
  onOpenCart: () => void;
}

export const CartToast: React.FC<CartToastProps> = ({
  toast,
  onClose,
  onOpenCart
}) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!toast) return;

    setProgress(100);
    const interval = 40; // 40ms interval
    const totalDuration = 4000; // 4000ms
    const decrement = (interval / totalDuration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - decrement;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <div 
      className="fixed top-20 sm:top-24 right-4 sm:right-6 z-[60] w-[calc(100%-2rem)] sm:w-[380px] bg-[#0E0E0E]/95 backdrop-blur-md border border-[#2D2D2D] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.95)] overflow-hidden animate-fadeIn"
      role="status"
      aria-live="polite"
    >
      {/* Top Banner */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2 border-b border-[#1E1E1E]">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="font-mono text-[10px] tracking-widest uppercase text-emerald-400 font-bold">
            ADDED TO SHOPPING BAG
          </span>
        </div>

        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors focus:outline-none"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Item Content */}
      <div className="p-4 flex gap-3.5 items-center">
        {/* Product Thumbnail */}
        <div className="w-14 h-16 sm:w-16 sm:h-20 bg-[#070707] border border-[#242424] rounded flex items-center justify-center p-1 overflow-hidden flex-shrink-0">
          {toast.thumbnail ? (
            <img
              src={toast.thumbnail}
              alt={toast.title}
              className="w-full h-full object-contain drop-shadow"
            />
          ) : (
            <ShoppingBag className="w-6 h-6 text-gray-600" />
          )}
        </div>

        {/* Product Details */}
        <div className="flex-1 min-w-0">
          <h4 className="font-editorial text-xs sm:text-sm font-bold text-white uppercase tracking-wider truncate">
            {toast.title}
          </h4>

          {/* Selected Variant Tags */}
          <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] font-mono text-gray-400">
            <span className="px-1.5 py-0.5 bg-[#181818] border border-[#2B2B2B] rounded text-gray-300">
              Size: <strong className="text-white">{toast.size}</strong>
            </span>
            <span className="px-1.5 py-0.5 bg-[#181818] border border-[#2B2B2B] rounded text-gray-300">
              Color: <strong className="text-white">{toast.color}</strong>
            </span>
            {toast.quantity > 1 && (
              <span className="px-1.5 py-0.5 bg-[#181818] border border-[#2B2B2B] rounded text-gray-300">
                Qty: <strong className="text-white">{toast.quantity}</strong>
              </span>
            )}
          </div>

          {/* Price */}
          <div className="mt-1.5 font-mono text-xs sm:text-sm font-bold text-white">
            ₹{(toast.price * toast.quantity).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-4 pb-3.5 pt-1">
        <button
          id="toast-view-cart-btn"
          onClick={() => {
            onClose();
            onOpenCart();
          }}
          className="w-full py-2 px-3 bg-[#C4151C] hover:bg-[#D91B22] active:scale-[0.98] transition-all text-white font-mono text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 shadow-lg"
        >
          <span>VIEW BAG &amp; CHECKOUT</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Animated Countdown Progress Bar */}
      <div className="w-full h-[2px] bg-[#1A1A1A]">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-[#C4151C] transition-all duration-75 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
