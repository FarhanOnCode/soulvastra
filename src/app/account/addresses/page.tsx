'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function loadAddresses() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('addresses').select('*').eq('user_id', user.id);
        if (data && data.length > 0) {
          setAddresses(data);
        } else {
          // Mock
          setAddresses([
            { id: '1', house_flat: 'Flat 402, Neo Tower', street: 'Cyber Street', city: 'Neo Tokyo', state: 'Tokyo', pin_code: '100-0001', is_default: true }
          ]);
        }
      } else {
        setAddresses([
          { id: '1', house_flat: 'Flat 402, Neo Tower', street: 'Cyber Street', city: 'Neo Tokyo', state: 'Tokyo', pin_code: '100-0001', is_default: true }
        ]);
      }
      setLoading(false);
    }
    loadAddresses();
  }, [supabase]);

  if (loading) return (
    <div style={{ padding: 'var(--space-12) 0', color: 'var(--ash)', fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
      Loading addresses...
    </div>
  );

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-8)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--border-color)' }}>
        <div>
          <h1 className="editorial-h2">Saved Addresses</h1>
          <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginTop: 'var(--space-2)' }}>Manage your shipping locations.</p>
        </div>
        <button className="btn-primary" style={{ padding: '12px 24px', fontSize: '0.65rem' }}>ADD NEW</button>
      </div>
      
      {addresses.length === 0 ? (
        <p style={{ color: 'var(--ash)', fontSize: '0.85rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>You have no saved addresses.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
          {addresses.map(addr => (
            <div key={addr.id} style={{ padding: 'var(--space-6)', backgroundColor: 'var(--charcoal)', border: '1px solid var(--border-color)', position: 'relative' }}>
              {addr.is_default && <span style={{ position: 'absolute', top: '16px', right: '16px', fontSize: '0.6rem', letterSpacing: '0.15em', padding: '4px 8px', backgroundColor: 'var(--off-white)', color: 'var(--black)', fontWeight: '700', textTransform: 'uppercase' }}>DEFAULT</span>}
              <div style={{ color: 'var(--silver)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 'var(--space-6)' }}>
                <p style={{ margin: 0 }}>{addr.house_flat}</p>
                <p style={{ margin: 0 }}>{addr.street}</p>
                {addr.area && <p style={{ margin: 0 }}>{addr.area}</p>}
                <p style={{ margin: 0 }}>{addr.city}, {addr.state} {addr.pin_code}</p>
              </div>
              
              <div style={{ display: 'flex', gap: 'var(--space-6)', borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-4)' }}>
                <button className="btn-text" style={{ padding: 0, borderBottom: 'none' }}>EDIT</button>
                <button className="btn-text" style={{ padding: 0, borderBottom: 'none', color: 'var(--red)' }}>DELETE</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
