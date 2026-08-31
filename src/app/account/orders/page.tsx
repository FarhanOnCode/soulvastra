'use client';
import Link from 'next/link';
import { useOrderStore } from '@/store/orderStore';

export default function OrdersPage() {
  const orders = useOrderStore((s) => s.orders);

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: 'var(--space-8)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--border-color)' }}>
        <h1 className="editorial-h2">Order History</h1>
        <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginTop: 'var(--space-2)' }}>View and track your previous orders.</p>
      </div>

      {orders.length === 0 ? (
        <div style={{ padding: 'var(--space-16) 0', textAlign: 'center' }}>
          <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginBottom: 'var(--space-8)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>You haven&apos;t placed any orders yet.</p>
          <Link href="/shop" className="btn-primary" style={{ display: 'inline-block' }}>START SHOPPING</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {orders.map((order) => (
            <div key={order.id} style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--charcoal)', padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.05em', color: 'var(--off-white)' }}>ORDER {order.orderNumber}</h3>
                  <p style={{ color: 'var(--ash)', margin: 0, fontSize: '0.75rem' }}>{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: '0 0 6px 0', fontWeight: 600, color: 'var(--ivory)' }}>₹{order.total.toLocaleString()}</p>
                  <span style={{ display: 'inline-block', padding: '4px 8px', backgroundColor: 'rgba(234, 179, 8, 0.1)', color: '#facc15', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em' }}>
                    {order.status}
                  </span>
                </div>
              </div>
              <p style={{ color: 'var(--silver)', fontSize: '0.85rem' }}>{order.items.length} items in this order.</p>
              <div style={{ marginTop: 'var(--space-4)' }}>
                <Link href={`/account/orders/${order.id}`} className="btn-text">VIEW DETAILS</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
