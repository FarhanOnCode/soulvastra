'use client';
import { useEffect, useRef, useState } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useOrderStore } from '@/store/orderStore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import './checkout.css';

type CheckoutConfig = {
  shipping: { standardRate: number; freeShippingThreshold: number };
  settings: { maintenanceMode: boolean };
};

const DRAFT_KEY = 'sv_checkout_draft';

export default function CheckoutPage() {
  const { items, cartTotal, clearCart } = useCartStore();
  const addOrder = useOrderStore((s) => s.addOrder);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState('');
  const [couponError, setCouponError] = useState('');
  const [orderError, setOrderError] = useState('');
  const [config, setConfig] = useState<CheckoutConfig | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/checkout-config')
      .then((res) => res.json())
      .then((data) => setConfig(data))
      .catch(() => setConfig(null));
  }, []);

  const subtotal = typeof cartTotal === 'function' ? cartTotal() : items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const threshold = config?.shipping.freeShippingThreshold ?? 999;
  const standardRate = config?.shipping.standardRate ?? 100;
  const shipping = subtotal >= threshold ? 0 : standardRate;
  const codFee = paymentMethod === 'Cash on Delivery' ? 50 : 0;
  const total = Math.max(0, subtotal + shipping + codFee - discount);

  const validateForm = (): string | null => {
    const form = formRef.current;
    if (!form) return 'Form not found';
    const email = (form.querySelector('[name="email"]') as HTMLInputElement)?.value;
    const phone = (form.querySelector('[name="phone"]') as HTMLInputElement)?.value;
    const pin = (form.querySelector('[name="pin"]') as HTMLInputElement)?.value;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Invalid email address';
    if (!phone || !/^\+?[0-9]{10,13}$/.test(phone.replace(/\s/g, ''))) return 'Invalid phone number (10 digits required)';
    if (!pin || !/^[0-9]{6}$/.test(pin)) return 'PIN code must be 6 digits';
    return null;
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    const res = await fetch(`/api/coupons?code=${encodeURIComponent(couponCode)}&subtotal=${subtotal}&shipping=${shipping}`);
    const data = await res.json();
    if (!res.ok) {
      setCouponError(data.error || 'Invalid coupon');
      return;
    }
    setDiscount(data.discount);
    setCouponApplied(data.coupon.code);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    if (config?.settings.maintenanceMode) {
      setOrderError('Store is in maintenance mode. Checkout is temporarily disabled.');
      return;
    }
    const validationError = validateForm();
    if (validationError) {
      setOrderError(validationError);
      return;
    }

    setIsProcessing(true);
    setOrderError('');
    const formData = new FormData(e.target as HTMLFormElement);
    const address = Object.fromEntries(formData.entries()) as Record<string, string>;
    delete address.payment;

    const payload = {
      items,
      couponCode: couponApplied,
      paymentMethod,
      address,
    };

    if (paymentMethod !== 'Cash on Delivery') {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
      router.push('/checkout/pay');
      return;
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, demoPaid: false }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');
      addOrder(data.order);
      clearCart();
      router.push(`/order-success?order=${data.order.orderNumber}`);
    } catch (err: unknown) {
      setOrderError(err instanceof Error ? err.message : 'Failed to place order');
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '24px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 600 }}>Checkout</h1>
        <p style={{ color: 'var(--ash)' }}>Your cart is empty.</p>
        <Link href="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="checkout-page container mt-8 mb-16">
      <h1 className="mb-8">CHECKOUT</h1>
      <div className="checkout-layout">
        <div className="checkout-form-container">
          <form onSubmit={handlePlaceOrder} id="checkout-form" ref={formRef}>
            <h2 className="checkout-section-title">Contact Information</h2>
            <div className="form-row">
              <input name="email" type="email" placeholder="Email Address" required className="form-input" />
              <input name="phone" type="tel" placeholder="Phone Number" required className="form-input" />
            </div>
            <h2 className="checkout-section-title mt-8">Delivery Address</h2>
            <div className="form-row">
              <input name="firstName" type="text" placeholder="First Name" required className="form-input" />
              <input name="lastName" type="text" placeholder="Last Name" required className="form-input" />
            </div>
            <input name="address" type="text" placeholder="House / Flat / Street" required className="form-input full-width" />
            <div className="form-row form-row-3">
              <input name="city" type="text" placeholder="City" required className="form-input" />
              <input name="state" type="text" placeholder="State" required className="form-input" />
              <input name="pin" type="text" placeholder="PIN Code" required className="form-input" maxLength={6} />
            </div>
            <h2 className="checkout-section-title mt-8">Payment Method</h2>
            <div className="payment-methods">
              {['UPI', 'Card', 'Net Banking', 'Cash on Delivery'].map((method) => (
                <label key={method} className={`payment-method ${paymentMethod === method ? 'selected' : ''}`}>
                  <input type="radio" name="payment" value={method} checked={paymentMethod === method} onChange={(e) => setPaymentMethod(e.target.value)} />
                  {method}
                </label>
              ))}
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--ash)', marginTop: 12 }}>
              {paymentMethod === 'Cash on Delivery'
                ? 'COD places the order immediately. ₹50 collection fee applies.'
                : 'Next step: demo payment gateway. No real money is charged.'}
            </p>
          </form>
        </div>

        <div className="checkout-summary">
          <h2 className="checkout-section-title">Order Summary</h2>
          <div className="summary-items">
            {items.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="summary-item">
                <div className="summary-item-image">
                  <img src={item.image} alt={item.name} />
                  <span className="summary-item-qty">{item.quantity}</span>
                </div>
                <div className="summary-item-info">
                  <h4>{item.name}</h4>
                  <p>Size: {item.size}</p>
                </div>
                <div className="summary-item-price">₹{(item.price * item.quantity).toLocaleString()}</div>
              </div>
            ))}
          </div>

          {!couponApplied ? (
            <div className="discount-section mt-4">
              <input type="text" placeholder="Coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="form-input" style={{ textTransform: 'uppercase' }} />
              <button type="button" onClick={applyCoupon} className="btn-ghost" style={{ padding: '10px 16px', fontSize: '0.7rem' }}>Apply</button>
            </div>
          ) : (
            <div className="discount-applied mt-4">
              <span style={{ fontSize: '0.78rem', color: '#4ade80' }}>✓ {couponApplied} — ₹{discount.toLocaleString()} off</span>
              <button type="button" onClick={() => { setDiscount(0); setCouponApplied(''); }} style={{ color: 'var(--ash)', fontSize: '0.7rem', marginLeft: 12 }}>Remove</button>
            </div>
          )}
          {couponError && <p style={{ color: 'var(--red)', fontSize: '0.75rem', marginTop: 6 }}>{couponError}</p>}

          <div className="summary-totals mt-8">
            <div className="summary-row"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
            <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
            {codFee > 0 && <div className="summary-row"><span>COD fee</span><span>₹{codFee}</span></div>}
            {discount > 0 && <div className="summary-row" style={{ color: '#4ade80' }}><span>Discount</span><span>−₹{discount.toLocaleString()}</span></div>}
            <div className="summary-row total-row"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
          </div>

          {orderError && (
            <div style={{ color: 'var(--red)', fontSize: '0.78rem', marginTop: 12, padding: 10, border: '1px solid var(--red)' }}>{orderError}</div>
          )}

          <button type="submit" form="checkout-form" className="btn-primary pay-btn mt-8" disabled={isProcessing} style={{ width: '100%', padding: 16 }}>
            {isProcessing
              ? 'Processing...'
              : paymentMethod === 'Cash on Delivery'
                ? `Place COD Order — ₹${total.toLocaleString()}`
                : `Continue to Payment — ₹${total.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  );
}
