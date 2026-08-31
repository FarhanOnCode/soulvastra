'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Save } from 'lucide-react';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    taxRate: 0,
    currency: 'INR',
    maintenanceMode: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    setLoading(true);
    const { data } = await supabase.from('store_settings').select('*').eq('key', 'general_settings').single();
    if (data && data.value_json) {
      setSettings(data.value_json);
    }
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const { data: existing } = await supabase.from('store_settings').select('id').eq('key', 'general_settings').single();
    
    if (existing) {
      await supabase.from('store_settings').update({ value_json: settings }).eq('key', 'general_settings');
    } else {
      await supabase.from('store_settings').insert([{ key: 'general_settings', value_json: settings }]);
    }
    
    setSaving(false);
    alert('Settings saved successfully.');
  };

  if (loading) return <div style={{ padding: '32px' }}>Loading settings...</div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>General Settings</h1>
          <p>Global configurations for your store</p>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '32px', maxWidth: '600px' }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Currency</label>
            <select value={settings.currency} onChange={e => setSettings({...settings, currency: e.target.value})} className="form-input full-width">
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Default Tax Rate (%)</label>
            <input type="number" step="0.01" value={settings.taxRate} onChange={e => setSettings({...settings, taxRate: parseFloat(e.target.value)})} className="form-input full-width" required />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" checked={settings.maintenanceMode} onChange={e => setSettings({...settings, maintenanceMode: e.target.checked})} />
            Enable Maintenance Mode (disables checkout)
          </label>

          <button type="submit" disabled={saving} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px', marginTop: '16px' }}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
