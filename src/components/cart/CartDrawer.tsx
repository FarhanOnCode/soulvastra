'use client';
import { useCartStore } from '@/store/cartStore';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import './CartDrawer.css';

export default function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem, updateQuantity, cartTotal } = useCartStore();
  const total = typeof cartTotal === 'function' ? cartTotal() : items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <>
      {isOpen && <div className="cart-overlay" onClick={toggleCart} />}
      <div className={`cart-drawer ${isOpen ? 'open' : ''}`}>

        {/* Header */}
        <div className="cart-header">
          <div>
            <p className="cart-title">Your Cart</p>
            <p className="cart-count-label">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
          </div>
          <button onClick={toggleCart} className="cart-close" aria-label="Close cart">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="cart-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={40} strokeWidth={1} style={{ color: 'var(--graphite)' }} />
              <p>Your cart is empty.</p>
              <button onClick={toggleCart} className="btn-text" style={{ marginTop: '8px' }}>
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map(item => (
              <div key={`${item.productId}-${item.size}`} className="cart-item">
                <div className="cart-item-image">
                  <img src={item.image} alt={item.name} />
                </div>
                <div className="cart-item-info">
                  <div>
                    <p className="cart-item-name">{item.name}</p>
                    <p className="cart-item-meta">Size: {item.size}</p>
                  </div>
                  <div className="cart-item-bottom">
                    <div className="cart-qty-controls">
                      <button onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}>
                        <Minus size={12} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}>
                        <Plus size={12} />
                      </button>
                    </div>
                    <p className="cart-item-price">₹{(item.price * item.quantity).toLocaleString()}</p>
                    <button className="cart-remove" onClick={() => removeItem(item.productId, item.size)} aria-label="Remove item">
                      <Trash2 size={14} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-subtotal">
              <span className="cart-subtotal-label">Subtotal</span>
              <span className="cart-subtotal-value">₹{total.toLocaleString()}</span>
            </div>
            <p className="cart-shipping-note">
              {total >= 999 ? '✓ Free shipping applied' : `Add ₹${(999 - total).toLocaleString()} more for free shipping`}
            </p>
            <Link href="/checkout" onClick={toggleCart} className="btn-primary cart-checkout-btn">
              Checkout
            </Link>
            <button onClick={toggleCart} className="cart-continue">
              Continue Shopping
            </button>
          </div>
        )}

      </div>
    </>
  );
}
