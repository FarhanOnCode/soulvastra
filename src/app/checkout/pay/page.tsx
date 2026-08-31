'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { useOrderStore } from '@/store/orderStore';
import '../checkout.css';

type Draft = {
  items: Array<{ productId: string; size: string; quantity: number; name: string; image: string; price: number }>;
  couponCode?: string;
  paymentMethod: string;
  address: Record<string, string>;
};

const DRAFT_KEY = 'sv_checkout_draft';

export default function DemoPaymentPage() {
  const router = useRouter();
  const clearCart = useCartStore((s) => s.clearCart);
  const addOrder = useOrderStore((s) => s.addOrder);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [bank, setBank] = useState('HDFC Bank');

  useEffect(() => {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) {
      router.replace('/checkout');
      return;
    }
    try {
      setDraft(JSON.parse(raw) as Draft);
    } catch {
      router.replace('/checkout');
    }
  }, [router]);

  if (!draft) {
    return <div className="container" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading payment...</div>;
  }

  const subtotal = draft.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const pay = async () => {
    if (paying) return;
    if (draft.paymentMethod === 'UPI' && upiId && !upiId.includes('@')) {
      setError('Enter a valid UPI ID (e.g. name@upi) or leave blank to use the demo ID.');
      return;
    }
    if (draft.paymentMethod === 'Card') {
      const digits = card.number.replace(/\s/g, '');
      if (digits && digits.length < 12) {
        setError('Enter a demo card number (any 12–16 digits) or leave blank.');
        return;
      }
    }
    setPaying(true);
    setError('');
    await new Promise((resolve) => setTimeout(resolve, 1600));
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, demoPaid: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Payment failed');
      sessionStorage.removeItem(DRAFT_KEY);
      addOrder(data.order);
      clearCart();
      router.push(`/order-success?order=${data.order.orderNumber}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Payment failed');
      setPaying(false);
    }
  };

  return (
    <div className="checkout-page container mt-8 mb-16">
      <h1>Demo Payment</h1>
      <p style={{ color: 'var(--ash)', marginTop: -32, marginBottom: 32, fontSize: '0.82rem' }}>
        SoulPay sandbox — no real money is charged. Use any details.
      </p>

      <div className="checkout-layout">
        <div className="checkout-form-container">
          <div className="payment-gateway">
            <div className="gateway-brand">
              <span>SoulPay</span>
              <em>DEMO GATEWAY</em>
            </div>
            <p className="gateway-method">Paying with {draft.paymentMethod}</p>

            {draft.paymentMethod === 'UPI' && (
              <div className="gateway-panel">
                <div className="upi-qr" aria-hidden="true">
                  <div />
                  <div />
                  <div />
                  <div />
                </div>
                <p>Scan QR or pay to <strong>soulvastra@upi</strong></p>
                <input className="form-input" placeholder="yourname@upi (optional)" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
              </div>
            )}

            {draft.paymentMethod === 'Card' && (
              <div className="gateway-panel">
                <input className="form-input full-width" placeholder="Card number" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} />
                <div className="form-row">
                  <input className="form-input" placeholder="MM/YY" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} />
                  <input className="form-input" placeholder="CVV" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} />
                </div>
                <input className="form-input full-width" placeholder="Name on card" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
              </div>
            )}

            {draft.paymentMethod === 'Net Banking' && (
              <div className="gateway-panel">
                <select className="form-input full-width" value={bank} onChange={(e) => setBank(e.target.value)}>
                  {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak'].map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
                <p style={{ fontSize: '0.75rem', color: 'var(--ash)' }}>You will be redirected to a simulated {bank} login.</p>
              </div>
            )}

            {error && <div style={{ color: 'var(--red)', fontSize: '0.78rem', marginTop: 12, padding: 10, border: '1px solid var(--red)' }}>{error}</div>}

            <button className="btn-primary pay-btn mt-8" style={{ width: '100%', padding: 16 }} disabled={paying} onClick={pay}>
              {paying ? 'Processing payment…' : `Pay now — ₹${subtotal.toLocaleString()}+`}
            </button>
            <Link href="/checkout" className="btn-ghost" style={{ display: 'block', textAlign: 'center', marginTop: 12, padding: 12 }}>
              Back to checkout
            </Link>
          </div>
        </div>

        <div className="checkout-summary">
          <h2 className="checkout-section-title">Paying for</h2>
          {draft.items.map((item) => (
            <div key={`${item.productId}-${item.size}`} className="summary-item">
              <div className="summary-item-info">
                <h4>{item.name}</h4>
                <p>Size {item.size} · Qty {item.quantity}</p>
              </div>
              <div className="summary-item-price">₹{(item.price * item.quantity).toLocaleString()}</div>
            </div>
          ))}
          <p style={{ fontSize: '0.72rem', color: 'var(--ash)', marginTop: 16 }}>
            Ship to {draft.address.firstName} {draft.address.lastName}, {draft.address.city}
          </p>
        </div>
      </div>
    </div>
  );
}
