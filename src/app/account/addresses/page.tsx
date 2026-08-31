'use client';
import { useState } from 'react';

const DEFAULT = [
  { id: '1', house_flat: 'Studio 12', street: 'Legacy Lane', city: 'Mumbai', state: 'Maharashtra', pin_code: '400001', is_default: true },
];

export default function AddressesPage() {
  const [addresses, setAddresses] = useState(DEFAULT);

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ marginBottom: 'var(--space-8)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--border-color)' }}>
        <h1 className="editorial-h2">Saved Addresses</h1>
        <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginTop: 'var(--space-2)' }}>Used at checkout for demo orders.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        {addresses.map((addr) => (
          <div key={addr.id} style={{ padding: 'var(--space-6)', backgroundColor: 'var(--charcoal)', border: '1px solid var(--border-color)' }}>
            {addr.is_default && <span style={{ fontSize: '0.6rem', letterSpacing: '0.15em', padding: '4px 8px', backgroundColor: 'var(--off-white)', color: 'var(--black)', fontWeight: 700 }}>DEFAULT</span>}
            <div style={{ color: 'var(--silver)', fontSize: '0.9rem', lineHeight: 1.6, marginTop: 12 }}>
              <p style={{ margin: 0 }}>{addr.house_flat}</p>
              <p style={{ margin: 0 }}>{addr.street}</p>
              <p style={{ margin: 0 }}>{addr.city}, {addr.state} {addr.pin_code}</p>
            </div>
            <button className="btn-text" style={{ marginTop: 16 }} onClick={() => setAddresses(addresses.filter((a) => a.id !== addr.id))}>DELETE</button>
          </div>
        ))}
      </div>
    </div>
  );
}
