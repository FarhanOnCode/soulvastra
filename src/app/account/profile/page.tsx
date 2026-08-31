'use client';
import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (data) {
          setProfile(data);
        } else {
          // If no profile row yet, just use user object info
          setProfile({ id: user.id, email: user.email, first_name: '', last_name: '', phone: '' });
        }
      } else {
        router.push('/login');
      }
      setLoading(false);
    }
    loadProfile();
  }, [supabase, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage('');

    const formData = new FormData(e.target as HTMLFormElement);
    const updates = {
      first_name: formData.get('first_name'),
      last_name: formData.get('last_name'),
      phone: formData.get('phone'),
    };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profile.id);

    if (error) {
      setMessage('Failed to update profile: ' + error.message);
    } else {
      setMessage('Profile updated successfully.');
    }
    setIsSaving(false);
  };

  if (loading) return (
    <div style={{ padding: 'var(--space-12) 0', color: 'var(--ash)', fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
      Loading profile...
    </div>
  );
  if (!profile) return null;

  return (
    <div style={{ maxWidth: '600px' }}>
      <div style={{ marginBottom: 'var(--space-8)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--border-color)' }}>
        <h1 className="editorial-h2">Personal Information</h1>
        <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginTop: 'var(--space-2)' }}>Manage your personal details and contact information.</p>
      </div>
      
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div>
            <label className="label" style={{ display: 'block', marginBottom: '8px' }}>First Name</label>
            <input name="first_name" type="text" defaultValue={profile?.first_name} className="form-input" />
          </div>
          <div>
            <label className="label" style={{ display: 'block', marginBottom: '8px' }}>Last Name</label>
            <input name="last_name" type="text" defaultValue={profile?.last_name} className="form-input" />
          </div>
        </div>
        <div>
          <label className="label" style={{ display: 'block', marginBottom: '8px' }}>Email Address</label>
          <input type="email" defaultValue={profile?.email} readOnly className="form-input" style={{ opacity: 0.5, cursor: 'not-allowed' }} />
        </div>
        <div>
          <label className="label" style={{ display: 'block', marginBottom: '8px' }}>Phone Number</label>
          <input name="phone" type="text" defaultValue={profile?.phone || ''} placeholder="+91 90000 00000" className="form-input" />
        </div>
        
        {message && <p style={{ fontSize: '0.75rem', color: message.includes('success') ? '#4ade80' : 'var(--red)', background: message.includes('success') ? 'rgba(74, 222, 128, 0.1)' : 'rgba(166, 25, 46, 0.1)', padding: '10px 14px', border: '1px solid', borderColor: message.includes('success') ? 'rgba(74, 222, 128, 0.2)' : 'rgba(166, 25, 46, 0.2)' }}>{message}</p>}
        
        <button type="submit" disabled={isSaving} className="btn-primary" style={{ alignSelf: 'flex-start', padding: '14px 32px' }}>
          {isSaving ? 'SAVING...' : 'SAVE CHANGES'}
        </button>
      </form>
    </div>
  );
}
