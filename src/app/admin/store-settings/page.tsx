'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Save } from 'lucide-react';

export default function AdminStoreSettings() {
  const [storeInfo, setStoreInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadStoreInfo();
  }, []);

  async function loadStoreInfo() {
    setLoading(true);
    const { data } = await supabase.from('store_settings').select('*').eq('key', 'store_info').single();
    if (data && data.value_json) {
      setStoreInfo({
        name: data.value_json.name || '',
        email: data.value_json.email || '',
        phone: data.value_json.phone || '',
        address: data.value_json.address || ''
      });
    }
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const { data: existing } = await supabase.from('store_settings').select('id').eq('key', 'store_info').single();
    
    if (existing) {
      await supabase.from('store_settings').update({ value_json: storeInfo }).eq('key', 'store_info');
    } else {
      await supabase.from('store_settings').insert([{ key: 'store_info', value_json: storeInfo }]);
    }
    
    setSaving(false);
    alert('Store information saved successfully.');
  };

  if (loading) return <div style={{ padding: '32px' }}>Loading store info...</div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Store Information</h1>
          <p>Public contact details for your brand</p>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '32px', maxWidth: '600px' }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Store Name</label>
            <input type="text" value={storeInfo.name} onChange={e => setStoreInfo({...storeInfo, name: e.target.value})} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Contact Email</label>
            <input type="email" value={storeInfo.email} onChange={e => setStoreInfo({...storeInfo, email: e.target.value})} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Support Phone Number</label>
            <input type="text" value={storeInfo.phone} onChange={e => setStoreInfo({...storeInfo, phone: e.target.value})} className="form-input full-width" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Business Address</label>
            <textarea value={storeInfo.address} onChange={e => setStoreInfo({...storeInfo, address: e.target.value})} className="form-input full-width" rows={3} />
          </div>

          <button type="submit" disabled={saving} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px', marginTop: '16px' }}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Store Info'}
          </button>
        </form>
      </div>
    </div>
  );
}
