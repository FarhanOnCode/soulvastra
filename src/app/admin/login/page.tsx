'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // MOCK LOGIN FOR ADMIN AS REQUESTED
    if (email === 'admin@soulvastra.demo' && password === 'Admin@123') {
      document.cookie = "admin_mock_session=true; path=/";
      router.push('/admin');
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user?.id)
        .single();

      if (profile?.role === 'ADMIN') {
        router.push('/admin');
      } else {
        await supabase.auth.signOut();
        setError('Unauthorized access.');
        setLoading(false);
      }
    } catch (err) {
      setError('Connection failed. Please check backend.');
      setLoading(false);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-primary)' }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: '32px', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <h1 className="text-center mb-8" style={{ color: 'var(--accent-primary)' }}>ADMIN PORTAL</h1>
        
        <div style={{ backgroundColor: 'rgba(234, 179, 8, 0.1)', border: '1px solid #eab308', padding: '12px', borderRadius: '4px', marginBottom: '24px', fontSize: '0.9rem', color: '#eab308' }}>
          <strong>Demo Access:</strong> Use mock credentials:<br/>
          admin@soulvastra.demo / Admin@123
        </div>

        {error && <div style={{ color: 'var(--danger)', marginBottom: '16px', textAlign: 'center' }}>{error}</div>}
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input 
            type="email" 
            placeholder="Admin Email" 
            required 
            value={email}
            onChange={e => setEmail(e.target.value)}
            style={{ padding: '12px', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'white', width: '100%' }}
          />
          <input 
            type="password" 
            placeholder="Password" 
            required 
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ padding: '12px', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'white', width: '100%' }}
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'AUTHENTICATING...' : 'ACCESS DASHBOARD'}
          </button>
        </form>
      </div>
    </div>
  );
}
