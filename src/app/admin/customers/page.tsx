import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export default async function AdminCustomers() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get(name: string) { return cookieStore.get(name)?.value; } } }
  );

  let customers = [
    { id: '1', name: 'Aryan Sharma', email: 'aryan@example.com', orders: 3, total_spent: 4500, joined: '2026-01-15' },
  ];

  try {
    const { data } = await supabase.from('profiles').select('id, first_name, last_name, email, created_at').eq('role', 'CUSTOMER');
    if (data && data.length > 0) {
      customers = data.map(c => ({
        id: c.id,
        name: `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'Unknown',
        email: c.email,
        orders: 0,
        total_spent: 0,
        joined: new Date(c.created_at).toISOString().split('T')[0]
      }));
    }
  } catch (err) {}

  return (
    <div>
      <h1 className="mb-8">CUSTOMERS</h1>
      
      <div className="admin-card p-0">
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
            {customers.map(c => (
              <tr key={c.id}>
                <td style={{ fontWeight: 'bold' }}>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.orders}</td>
                <td>₹{c.total_spent}</td>
                <td>{c.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
