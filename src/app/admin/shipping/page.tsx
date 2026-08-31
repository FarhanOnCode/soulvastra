'use client';
import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { storeRequest } from '@/lib/storeClient';
import type { ShippingSettings } from '@/lib/db';

export default function AdminShipping() {
  const [shipping, setShipping] = useState<ShippingSettings>({
    standardRate: 100,
    expressRate: 250,
    freeShippingThreshold: 999,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    storeRequest<{ data: ShippingSettings }>('shipping', 'get')
      .then((res) => setShipping(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await storeRequest('shipping', 'update', { payload: shipping });
    setSaving(false);
    alert('Shipping rates saved successfully.');
  };

  if (loading) return <div style={{ padding: '32px' }}>Loading shipping rates...</div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Shipping Rates</h1>
          <p>Configure delivery charges</p>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '32px', maxWidth: '600px' }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Standard Shipping Rate (₹)</label>
            <input type="number" value={shipping.standardRate} onChange={(e) => setShipping({ ...shipping, standardRate: parseFloat(e.target.value) })} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Express Shipping Rate (₹)</label>
            <input type="number" value={shipping.expressRate} onChange={(e) => setShipping({ ...shipping, expressRate: parseFloat(e.target.value) })} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Free Shipping Threshold (₹)</label>
            <input type="number" value={shipping.freeShippingThreshold} onChange={(e) => setShipping({ ...shipping, freeShippingThreshold: parseFloat(e.target.value) })} className="form-input full-width" required />
            <p style={{ fontSize: '0.8rem', color: 'var(--ash)', marginTop: '8px' }}>Orders above this amount will have 0 standard shipping charge.</p>
          </div>
          <button type="submit" disabled={saving} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px', marginTop: '16px' }}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Shipping Rates'}
          </button>
        </form>
      </div>
    </div>
  );
}
