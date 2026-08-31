'use client';
import { useState, useRef } from 'react';
import { useCartStore } from '@/store/cartStore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import './checkout.css';

export default function CheckoutPage() {
  const { items, cartTotal, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState('');
  const [couponError, setCouponError] = useState('');
  const [orderError, setOrderError] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 999 ? 0 : 100;
  const total = Math.max(0, subtotal + shipping - discount);

  // Validate form fields before submission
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
    try {
      const { data } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.toUpperCase().trim())
        .eq('is_active', true)
        .single();

      if (!data) { setCouponError('Invalid or expired coupon code'); return; }

      // Check expiry
      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setCouponError('This coupon has expired'); return;
      }
      // Check usage limit
      if (data.usage_limit && data.usage_count >= data.usage_limit) {
        setCouponError('Coupon usage limit reached'); return;
      }
      // Check minimum order
      if (data.min_order_value && subtotal < data.min_order_value) {
        setCouponError(`Minimum order of ₹${data.min_order_value} required`); return;
      }

      let discountAmount = 0;
      if (data.discount_type === 'PERCENTAGE') {
        discountAmount = Math.floor(subtotal * (data.discount_value / 100));
        if (data.max_discount_amount) discountAmount = Math.min(discountAmount, data.max_discount_amount);
      } else if (data.discount_type === 'FIXED') {
        discountAmount = data.discount_value;
      } else if (data.discount_type === 'FREE_SHIPPING') {
        discountAmount = shipping;
      }

      setDiscount(discountAmount);
      setCouponApplied(data.code);
      setCouponError('');
    } catch (err) {
      setCouponError('Failed to validate coupon. Try again.');
    }
  };

  const removeCoupon = () => {
    setDiscount(0);
    setCouponApplied('');
    setCouponCode('');
    setCouponError('');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return; // Prevent double submit

    const validationError = validateForm();
    if (validationError) { setOrderError(validationError); return; }

    setIsProcessing(true);
    setOrderError('');

    const formData = new FormData(e.target as HTMLFormElement);
    const formEntries = Object.fromEntries(formData.entries());

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const orderNumber = `NT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

      // Determine payment_status — COD = PENDING, others = PAID (mock)
      const paymentStatus = paymentMethod === 'Cash on Delivery' ? 'PENDING' : 'PAID';

      // 1. Insert the order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_number: orderNumber,
          user_id: user?.id || null,
          status: 'PENDING',
          payment_method: paymentMethod,
          payment_status: paymentStatus,
          shipping_method: 'STANDARD',
          coupon_code: couponApplied || null,
          discount_amount: discount,
          shipping_amount: shipping,
          subtotal_amount: subtotal,
          total_amount: total,
          address_data: formEntries,
          notes: formEntries.notes || null,
        })
        .select('id')
        .single();

      if (orderError || !orderData) {
        throw new Error(orderError?.message || 'Failed to create order');
      }

      const orderId = orderData.id;

      // 2. Insert order items
      const orderItems = items.map(item => ({
        order_id: orderId,
        product_id: item.productId,
        variant_id: item.variantId || null, // Now using variantId from cart
        product_name: item.name,
        variant_name: item.size,
        quantity: item.quantity,
        price_at_time: item.price,
        total_price: item.price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.warn('Order items insert failed:', itemsError.message);
      } else {
        // 2.5 Decrement inventory
        try {
          await supabase.rpc('decrement_inventory', { p_order_id: orderId });
        } catch (invError) {
          console.warn('Inventory decrement failed:', invError);
        }
      }

      // 3. Increment coupon usage if applied
      if (couponApplied) {
        try {
          await supabase.rpc('increment_coupon_usage', { coupon_code: couponApplied });
        } catch (e) {}
      }

      // 4. Clear cart and redirect to success
      clearCart();
      router.push(`/order-success?order=${orderNumber}`);

    } catch (err: any) {
      setOrderError(err.message || 'Failed to place order. Please try again.');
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
        {/* Left: Form */}
        <div className="checkout-form-container">
          <form onSubmit={handlePlaceOrder} id="checkout-form" ref={formRef}>

            <h2 className="checkout-section-title">Contact Information</h2>
            <div className="form-row">
              <input name="email" type="email" placeholder="Email Address" required className="form-input" />
              <input name="phone" type="tel" placeholder="Phone Number" required className="form-input" pattern="[0-9+\s]{10,13}" />
            </div>

            <h2 className="checkout-section-title mt-8">Delivery Address</h2>
            <div className="form-row">
              <input name="firstName" type="text" placeholder="First Name" required className="form-input" />
              <input name="lastName" type="text" placeholder="Last Name" required className="form-input" />
            </div>
            <input name="address" type="text" placeholder="House / Flat / Street" required className="form-input full-width" />
            <input name="area" type="text" placeholder="Area / Landmark" className="form-input full-width" />
            <div className="form-row form-row-3">
              <input name="city" type="text" placeholder="City" required className="form-input" />
              <input name="state" type="text" placeholder="State" required className="form-input" />
              <input name="pin" type="text" placeholder="PIN Code" required className="form-input" maxLength={6} pattern="[0-9]{6}" />
            </div>

            <h2 className="checkout-section-title mt-8">Payment Method</h2>
            <div className="payment-methods">
              {['UPI', 'Card', 'Net Banking', 'Cash on Delivery'].map(method => (
                <label key={method} className={`payment-method ${paymentMethod === method ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  {method}
                </label>
              ))}
            </div>
            {paymentMethod === 'Cash on Delivery' && (
              <p style={{ fontSize: '0.78rem', color: 'var(--ash)', marginTop: '8px' }}>
                ₹50 COD fee will be added. Pay in cash when your order is delivered.
              </p>
            )}

            <textarea name="notes" placeholder="Order notes (optional)" className="form-input full-width" style={{ marginTop: '16px', minHeight: '80px', resize: 'vertical' }} />
          </form>
        </div>

        {/* Right: Summary */}
        <div className="checkout-summary">
          <h2 className="checkout-section-title">Order Summary</h2>

          <div className="summary-items">
            {items.map(item => (
              <div key={`${item.productId}-${item.size}`} className="summary-item">
                <div className="summary-item-image">
                  <img src={item.image} alt={item.name} />
                  <span className="summary-item-qty">{item.quantity}</span>
                </div>
                <div className="summary-item-info">
                  <h4>{item.name}</h4>
                  <p>Size: {item.size}</p>
                </div>
                <div className="summary-item-price">
                  ₹{(item.price * item.quantity).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {/* Coupon */}
          {!couponApplied ? (
            <div className="discount-section mt-4">
              <input
                type="text"
                placeholder="Coupon code"
                value={couponCode}
                onChange={e => { setCouponCode(e.target.value); setCouponError(''); }}
                className="form-input"
                style={{ textTransform: 'uppercase' }}
              />
              <button type="button" onClick={applyCoupon} className="btn-ghost" style={{ padding: '10px 16px', fontSize: '0.7rem' }}>
                Apply
              </button>
            </div>
          ) : (
            <div className="discount-applied mt-4">
              <span style={{ fontSize: '0.78rem', color: '#4ade80' }}>✓ {couponApplied} applied — ₹{discount.toLocaleString()} off</span>
              <button type="button" onClick={removeCoupon} style={{ color: 'var(--ash)', fontSize: '0.7rem', marginLeft: '12px' }}>Remove</button>
            </div>
          )}
          {couponError && <p style={{ color: 'var(--red)', fontSize: '0.75rem', marginTop: '6px' }}>{couponError}</p>}

          {/* Totals */}
          <div className="summary-totals mt-8">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString()}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: '#4ade80' }}>
                <span>Discount</span>
                <span>−₹{discount.toLocaleString()}</span>
              </div>
            )}
            <div className="summary-row total-row">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
          </div>

          {orderError && (
            <div style={{ color: 'var(--red)', fontSize: '0.78rem', marginTop: '12px', padding: '10px', border: '1px solid var(--red)', background: 'rgba(196,30,30,0.08)' }}>
              {orderError}
            </div>
          )}

          <button
            type="submit"
            form="checkout-form"
            className="btn-primary pay-btn mt-8"
            disabled={isProcessing}
            style={{ width: '100%', padding: '16px', fontSize: '0.75rem', letterSpacing: '0.15em' }}
          >
            {isProcessing ? 'Placing Order...' : `Place Order — ₹${total.toLocaleString()}`}
          </button>

          <p style={{ fontSize: '0.65rem', color: 'var(--ash)', textAlign: 'center', marginTop: '12px', lineHeight: 1.6 }}>
            By placing your order you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
