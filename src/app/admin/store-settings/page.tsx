'use client';
import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { storeRequest } from '@/lib/storeClient';
import type { StoreInfo } from '@/lib/db';

export default function AdminStoreSettings() {
  const [storeInfo, setStoreInfo] = useState<StoreInfo>({ name: '', email: '', phone: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    storeRequest<{ data: StoreInfo }>('storeInfo', 'get')
      .then((res) => setStoreInfo(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await storeRequest('storeInfo', 'update', { payload: storeInfo });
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
            <input type="text" value={storeInfo.name} onChange={(e) => setStoreInfo({ ...storeInfo, name: e.target.value })} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Contact Email</label>
            <input type="email" value={storeInfo.email} onChange={(e) => setStoreInfo({ ...storeInfo, email: e.target.value })} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Support Phone Number</label>
            <input type="text" value={storeInfo.phone} onChange={(e) => setStoreInfo({ ...storeInfo, phone: e.target.value })} className="form-input full-width" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Business Address</label>
            <textarea value={storeInfo.address} onChange={(e) => setStoreInfo({ ...storeInfo, address: e.target.value })} className="form-input full-width" rows={3} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px', marginTop: '16px' }}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Store Info'}
          </button>
        </form>
      </div>
    </div>
  );
}
