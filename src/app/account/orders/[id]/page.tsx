'use client';
import { useState, useEffect, use } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function loadOrder() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('orders')
          .select('*, order_items(*, product_variants(product_id, products(name)))')
          .eq('id', id)
          .eq('user_id', user.id)
          .single();
        if (data) {
          setOrder(data);
        }
      }
      setLoading(false);
    }
    loadOrder();
  }, [id, supabase]);

  if (loading) return <div className="container mt-16 mb-16 text-center">Loading order...</div>;
  if (!order) return <div className="container mt-16 mb-16 text-center">Order not found.</div>;

  return (
    <div>
      <Link href="/account/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--silver)', marginBottom: '24px', textDecoration: 'none' }}>
        <ArrowLeft size={16} /> Back to Orders
      </Link>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
        <div>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '2rem' }}>Order {order.order_number}</h1>
          <p style={{ color: 'var(--ash)', margin: 0 }}>Placed on {new Date(order.created_at).toLocaleString()}</p>
        </div>
        <span style={{ padding: '6px 12px', backgroundColor: order.status === 'DELIVERED' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)', color: order.status === 'DELIVERED' ? '#4ade80' : '#facc15', fontSize: '0.85rem', fontWeight: 'bold' }}>
          {order.status}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
        <div>
          <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>Items</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {order.order_items?.map((item: any, i: number) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>{item.product_name}</p>
                    <p style={{ color: 'var(--silver)', margin: 0, fontSize: '0.9rem' }}>Qty: {item.quantity}</p>
                  </div>
                  <p style={{ margin: 0 }}>₹{item.price_at_time * item.quantity}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>Summary</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ color: 'var(--silver)' }}>Subtotal</span>
              <span>₹{order.total_amount + order.discount_amount - order.shipping_amount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ color: 'var(--silver)' }}>Shipping</span>
              <span>{order.shipping_amount === 0 ? 'Free' : `₹${order.shipping_amount}`}</span>
            </div>
            {order.discount_amount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: '#4ade80' }}>
                <span>Discount</span>
                <span>-₹{order.discount_amount}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)', fontWeight: 'bold', fontSize: '1.2rem' }}>
              <span>Total</span>
              <span>₹{order.total_amount}</span>
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px' }}>
             <h2 style={{ fontSize: '1.2rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>Details</h2>
             <div style={{ marginBottom: '16px' }}>
               <h3 style={{ fontSize: '0.9rem', color: 'var(--ash)', marginBottom: '8px' }}>Payment Method</h3>
               <p style={{ margin: 0 }}>{order.payment_method}</p>
             </div>
             <div>
               <h3 style={{ fontSize: '0.9rem', color: 'var(--ash)', marginBottom: '8px' }}>Shipping Address</h3>
               <p style={{ margin: 0, lineHeight: 1.5, color: 'var(--silver)' }}>
                 {order.address_data?.firstName} {order.address_data?.lastName}<br />
                 {order.address_data?.address}<br />
                 {order.address_data?.area && <>{order.address_data.area}<br /></>}
                 {order.address_data?.city}, {order.address_data?.state} {order.address_data?.pin}
               </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
