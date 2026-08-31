'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (data) {
        setProfile(data);
      } else {
        setProfile({ id: user.id, email: user.email, first_name: '', last_name: '', phone: '' });
      }
    } else {
      router.push('/admin/login');
    }
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    await supabase.from('profiles').update({
      first_name: profile.first_name,
      last_name: profile.last_name,
      phone: profile.phone
    }).eq('id', profile.id);
    
    setSaving(false);
    alert('Admin profile saved successfully.');
  };

  if (loading) return <div style={{ padding: '32px' }}>Loading profile...</div>;
  if (!profile) return null;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Admin Profile</h1>
          <p>Manage your personal administrator details</p>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '32px', maxWidth: '600px' }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>First Name</label>
              <input type="text" value={profile.first_name || ''} onChange={e => setProfile({...profile, first_name: e.target.value})} className="form-input full-width" required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Last Name</label>
              <input type="text" value={profile.last_name || ''} onChange={e => setProfile({...profile, last_name: e.target.value})} className="form-input full-width" required />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Email Address (Login ID)</label>
            <input type="email" value={profile.email} readOnly className="form-input full-width" style={{ color: 'var(--ash)' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Phone Number</label>
            <input type="text" value={profile.phone || ''} onChange={e => setProfile({...profile, phone: e.target.value})} className="form-input full-width" />
          </div>

          <button type="submit" disabled={saving} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px', marginTop: '16px' }}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
