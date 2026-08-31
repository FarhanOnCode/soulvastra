import './admin.css';
import Link from 'next/link';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export default async function AdminDashboard() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get(name: string) { return cookieStore.get(name)?.value; } } }
  );

  let totalRevenue = 154200;
  let totalOrders = 124;
  let totalCustomers = 89;
  let recentOrders = [
    { id: 'NT-10482', customer: 'Aryan Sharma', date: '2026-08-14', status: 'Processing', total: 1299 },
    { id: 'NT-10481', customer: 'Neha Patel', date: '2026-08-14', status: 'Pending', total: 2598 },
    { id: 'NT-10480', customer: 'Rahul Kumar', date: '2026-08-13', status: 'Shipped', total: 899 }
  ];

  try {
    const [{ count: ordersCount }, { count: customersCount }, { data: ordersData }] = await Promise.all([
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'CUSTOMER'),
      supabase.from('orders').select('id, order_number, total_amount, created_at, status, profiles(first_name, last_name)').order('created_at', { ascending: false }).limit(5)
    ]);

    if (ordersCount !== null) totalOrders = ordersCount;
    if (customersCount !== null) totalCustomers = customersCount;
    
    const { data: allOrders } = await supabase.from('orders').select('total_amount').eq('payment_status', 'PAID');
    if (allOrders) {
      totalRevenue = allOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
    }

    if (ordersData && ordersData.length > 0) {
      recentOrders = ordersData.map(o => ({
        id: o.order_number,
        customer: (o.profiles as any) ? `${(o.profiles as any).first_name} ${(o.profiles as any).last_name}` : 'Guest',
        date: new Date(o.created_at).toISOString().split('T')[0],
        status: o.status,
        total: o.total_amount
      }));
    }
  } catch (err) {}

  return (
    <div>
      <h1 className="mb-8">DASHBOARD</h1>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Revenue</h3>
          <div className="stat-value">₹{totalRevenue.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <h3>Orders</h3>
          <div className="stat-value">{totalOrders}</div>
        </div>
        <div className="stat-card">
          <h3>Customers</h3>
          <div className="stat-value">{totalCustomers}</div>
        </div>
        <div className="stat-card">
          <h3>Low Stock Items</h3>
          <div className="stat-value">12</div>
        </div>
      </div>
      
      <div className="mt-16">
        <h2 className="mb-4">Recent Orders</h2>
        <div className="stat-card" style={{padding: 0}}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {[1,2,3,4,5].map(i => (
                <tr key={i}>
                  <td>#NT-2026-104{i}</td>
                  <td>customer{i}@demo.com</td>
                  <td>2026-08-14</td>
                  <td>₹1,299</td>
                  <td><span className="status-badge status-pending">Processing</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
