'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { storeRequest } from '@/lib/storeClient';
import './admin.css';

type Stats = {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  lowStock: number;
  recentOrders: Array<{ id: string; order_number: string; customer: string; date: string; status: string; total: number }>;
};

function statusClass(status: string) {
  return `status-${status.toLowerCase()}`;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    storeRequest<{ data: Stats }>('stats')
      .then((res) => setStats(res.data))
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) return <p style={{ color: 'var(--red)' }}>{error}</p>;
  if (!stats) return <p style={{ color: 'var(--ash)' }}>Loading dashboard…</p>;

  return (
    <div>
      <h1 className="mb-8">DASHBOARD</h1>
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Revenue</h3>
          <div className="stat-value">₹{stats.totalRevenue.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <h3>Orders</h3>
          <div className="stat-value">{stats.totalOrders}</div>
        </div>
        <div className="stat-card">
          <h3>Customers</h3>
          <div className="stat-value">{stats.totalCustomers}</div>
        </div>
        <div className="stat-card">
          <h3>Low Stock Items</h3>
          <div className="stat-value">{stats.lowStock}</div>
        </div>
      </div>

      <div className="mt-16">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <h2 className="mb-4">Recent Orders</h2>
          <Link href="/admin/orders" className="btn-text">View all</Link>
        </div>
        <div className="stat-card" style={{ padding: 0 }}>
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
              {stats.recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.order_number}</td>
                  <td>{order.customer}</td>
                  <td>{order.date}</td>
                  <td>₹{order.total.toLocaleString()}</td>
                  <td><span className={`status-badge ${statusClass(order.status)}`}>{order.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
