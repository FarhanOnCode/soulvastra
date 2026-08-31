'use client';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';

function OrderSuccessContent() {
  const params = useSearchParams();
  const orderNumber = params.get('order') || 'NT-2026-XXXXX';

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '2rem',
    }}>
      <div style={{
        width: '64px',
        height: '64px',
        borderRadius: '50%',
        background: 'rgba(74, 222, 128, 0.12)',
        border: '1px solid rgba(74, 222, 128, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.8rem',
        marginBottom: '2rem',
      }}>✓</div>

      <p style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--red)', marginBottom: '1rem' }}>
        Order Confirmed
      </p>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,4vw,3.5rem)', fontWeight: 600, color: 'var(--off-white)', marginBottom: '1rem', lineHeight: 1 }}>
        Thank You!
      </h1>
      <p style={{ color: 'var(--silver)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
        Your order has been placed successfully.
      </p>
      <p style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: 'var(--ash)', marginBottom: '2rem' }}>
        Order Number: <strong style={{ color: 'var(--off-white)' }}>{orderNumber}</strong>
      </p>
      <p style={{ fontSize: '0.82rem', color: 'var(--silver)', maxWidth: '480px', lineHeight: 1.7, marginBottom: '3rem' }}>
        We've received your order and are getting it ready. You'll receive a confirmation
        email shortly. Track your order anytime from your account.
      </p>

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link href="/account/orders" className="btn-primary">Track Order</Link>
        <Link href="/shop" className="btn-ghost">Continue Shopping</Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
