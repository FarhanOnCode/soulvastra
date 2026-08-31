'use client';
import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useOrderStore } from '@/store/orderStore';

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const order = useOrderStore((s) => s.getOrder(id));

  if (!order) {
    return (
      <div>
        <p style={{ color: 'var(--ash)', marginBottom: 16 }}>Order not found.</p>
        <Link href="/account/orders" className="btn-text">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/account/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--silver)', marginBottom: 24 }}>
        <ArrowLeft size={16} /> Back to Orders
      </Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '2rem' }}>Order {order.orderNumber}</h1>
          <p style={{ color: 'var(--ash)', margin: 0 }}>Placed on {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span style={{ padding: '6px 12px', backgroundColor: 'rgba(234, 179, 8, 0.2)', color: '#facc15', fontSize: '0.85rem', fontWeight: 'bold' }}>
          {order.status}
        </span>
      </div>
      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: 24 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Items</h2>
        {order.items.map((item) => (
          <div key={`${item.productId}-${item.size}`} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <p style={{ margin: 0, fontWeight: 'bold' }}>{item.name}</p>
              <p style={{ color: 'var(--silver)', margin: 0, fontSize: '0.9rem' }}>Size {item.size} · Qty {item.quantity}</p>
            </div>
            <p style={{ margin: 0 }}>₹{(item.price * item.quantity).toLocaleString()}</p>
          </div>
        ))}
        <div style={{ borderTop: '1px solid var(--border-color)', marginTop: 16, paddingTop: 16, display: 'flex', justifyContent: 'space-between' }}>
          <span>Total</span>
          <strong>₹{order.total.toLocaleString()}</strong>
        </div>
      </div>
    </div>
  );
}
