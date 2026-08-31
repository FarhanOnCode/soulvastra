'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Save } from 'lucide-react';

export default function AdminShipping() {
  const [shipping, setShipping] = useState({
    standardRate: 100,
    expressRate: 250,
    freeShippingThreshold: 999
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadShipping();
  }, []);

  async function loadShipping() {
    setLoading(true);
    const { data } = await supabase.from('store_settings').select('*').eq('key', 'shipping_rates').single();
    if (data && data.value_json) {
      setShipping({
        standardRate: data.value_json.standard || 100,
        expressRate: data.value_json.express || 250,
        freeShippingThreshold: data.value_json.free_threshold || 999
      });
    }
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const payload = {
      standard: shipping.standardRate,
      express: shipping.expressRate,
      free_threshold: shipping.freeShippingThreshold
    };
    
    const { data: existing } = await supabase.from('store_settings').select('id').eq('key', 'shipping_rates').single();
    
    if (existing) {
      await supabase.from('store_settings').update({ value_json: payload }).eq('key', 'shipping_rates');
    } else {
      await supabase.from('store_settings').insert([{ key: 'shipping_rates', value_json: payload }]);
    }
    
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
            <input type="number" value={shipping.standardRate} onChange={e => setShipping({...shipping, standardRate: parseFloat(e.target.value)})} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Express Shipping Rate (₹)</label>
            <input type="number" value={shipping.expressRate} onChange={e => setShipping({...shipping, expressRate: parseFloat(e.target.value)})} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Free Shipping Threshold (₹)</label>
            <input type="number" value={shipping.freeShippingThreshold} onChange={e => setShipping({...shipping, freeShippingThreshold: parseFloat(e.target.value)})} className="form-input full-width" required />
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
