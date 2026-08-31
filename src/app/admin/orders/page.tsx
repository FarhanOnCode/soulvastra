import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { Eye, Edit } from 'lucide-react';

export default async function AdminOrders() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get(name: string) { return cookieStore.get(name)?.value; } } }
  );

  let orders = [
    { id: '1', order_number: 'NT-10482', customer: 'Aryan Sharma', date: '2026-08-14', status: 'Processing', total: 1299 },
  ];

  try {
    const { data } = await supabase.from('orders').select('id, order_number, total_amount, created_at, status, profiles(first_name, last_name)').order('created_at', { ascending: false });
    if (data && data.length > 0) {
      orders = data.map(o => ({
        id: o.id,
        order_number: o.order_number,
        customer: (o.profiles as any)?.first_name ? `${(o.profiles as any).first_name} ${(o.profiles as any).last_name}` : 'Guest',
        date: new Date(o.created_at).toISOString().split('T')[0],
        status: o.status,
        total: o.total_amount
      }));
    }
  } catch (err) {}

  return (
    <div>
      <h1 className="mb-8">ORDERS</h1>
      
      <div className="admin-card p-0">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td style={{ fontWeight: 'bold' }}>{o.order_number}</td>
                <td>{o.customer}</td>
                <td>{o.date}</td>
                <td>₹{o.total}</td>
                <td>
                  <span className={`status-badge ${o.status.toLowerCase()}`}>
                    {o.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="icon-btn"><Eye size={18} /></button>
                    <button className="icon-btn"><Edit size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
