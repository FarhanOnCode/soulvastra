'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function loadOrders() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('orders')
          .select('*, order_items(*, product_variants(product_id, products(name)))')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (data && data.length > 0) {
          setOrders(data);
        }
      }
      setLoading(false);
    }
    loadOrders();
  }, [supabase]);

  if (loading) return (
    <div style={{ padding: 'var(--space-12) 0', color: 'var(--ash)', fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
      Loading orders...
    </div>
  );

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: 'var(--space-8)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--border-color)' }}>
        <h1 className="editorial-h2">Order History</h1>
        <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginTop: 'var(--space-2)' }}>View and track your previous orders.</p>
      </div>
      
      {orders.length === 0 ? (
        <div style={{ padding: 'var(--space-16) 0', textAlign: 'center' }}>
          <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginBottom: 'var(--space-8)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>You haven't placed any orders yet.</p>
          <Link href="/shop" className="btn-primary" style={{ display: 'inline-block' }}>START SHOPPING</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {orders.map(order => (
            <div key={order.id} style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--charcoal)', padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.05em', color: 'var(--off-white)' }}>ORDER {order.order_number}</h3>
                  <p style={{ color: 'var(--ash)', margin: 0, fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: '0 0 6px 0', fontWeight: '600', color: 'var(--ivory)', fontSize: '0.9rem' }}>₹{order.total_amount.toLocaleString()}</p>
                  <span style={{ display: 'inline-block', padding: '4px 8px', backgroundColor: order.status === 'DELIVERED' ? 'rgba(74, 222, 128, 0.1)' : 'rgba(234, 179, 8, 0.1)', color: order.status === 'DELIVERED' ? '#4ade80' : '#facc15', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', border: '1px solid', borderColor: order.status === 'DELIVERED' ? 'rgba(74, 222, 128, 0.2)' : 'rgba(234, 179, 8, 0.2)' }}>
                    {order.status}
                  </span>
                </div>
              </div>
              <div>
                <p style={{ color: 'var(--silver)', fontSize: '0.85rem' }}>
                  {order.order_items?.length || 1} items in this order.
                </p>
                <div style={{ marginTop: 'var(--space-4)' }}>
                  <Link href={`/account/orders/${order.id}`} className="btn-text">VIEW DETAILS</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
