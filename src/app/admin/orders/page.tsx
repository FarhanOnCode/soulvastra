'use client';
import { Fragment, useEffect, useState } from 'react';
import { storeRequest } from '@/lib/storeClient';
import type { DemoOrder } from '@/lib/types';

const STATUSES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrders() {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await storeRequest<{ data: DemoOrder[] }>('orders', 'list');
    setOrders(res.data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await storeRequest('orders', 'update', { id, payload: { status } });
    load();
  };

  return (
    <div>
      <h1 className="mb-8">ORDERS</h1>
      <div className="admin-card p-0">
        {loading ? <div style={{ padding: 32 }}>Loading...</div> : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <Fragment key={order.id}>
                  <tr>
                    <td style={{ fontWeight: 'bold' }}>{order.orderNumber}</td>
                    <td>{`${order.address.firstName || ''} ${order.address.lastName || ''}`.trim() || order.address.email || 'Guest'}</td>
                    <td>{order.createdAt.slice(0, 10)}</td>
                    <td>₹{order.total.toLocaleString()}</td>
                    <td>{order.paymentMethod} · {order.paymentStatus}</td>
                    <td>
                      <select
                        className="form-input"
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        style={{ width: 150 }}
                      >
                        {STATUSES.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    </td>
                    <td>
                      <button className="btn-text" onClick={() => setOpenId(openId === order.id ? null : order.id)}>
                        {openId === order.id ? 'Hide' : 'View'}
                      </button>
                    </td>
                  </tr>
                  {openId === order.id && (
                    <tr>
                      <td colSpan={7} style={{ background: 'var(--bg-secondary)', color: 'var(--silver)', fontSize: '0.82rem' }}>
                        {order.items.map((item) => (
                          <div key={`${item.productId}-${item.size}`} style={{ marginBottom: 6 }}>
                            {item.name} · {item.size} × {item.quantity} — ₹{(item.price * item.quantity).toLocaleString()}
                          </div>
                        ))}
                        <div style={{ marginTop: 8 }}>
                          Ship to {order.address.address}, {order.address.city} {order.address.pin}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--ash)' }}>No orders yet.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
