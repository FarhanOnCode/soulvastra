'use client';
import { useEffect, useState } from 'react';
import { storeRequest } from '@/lib/storeClient';
import type { StoreCustomer } from '@/lib/db';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<StoreCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storeRequest<{ data: StoreCustomer[] }>('customers', 'list')
      .then((res) => setCustomers(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-8">CUSTOMERS</h1>
      <div className="admin-card p-0">
        {loading ? <div style={{ padding: 32 }}>Loading...</div> : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Joined Date</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td style={{ fontWeight: 'bold' }}>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.orders}</td>
                  <td>₹{customer.total_spent.toLocaleString()}</td>
                  <td>{customer.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
