'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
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

      // Check role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user?.id)
        .single();

      if (profile?.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/account');
      }
    } catch (err) {
      setError('Connection failed. Please check backend.');
      setLoading(false);
    }
  };

  return (
    <div className="container mt-16 mb-16" style={{ maxWidth: '400px', margin: '100px auto' }}>
      <h1 className="text-center mb-8">LOGIN</h1>
      {error && <div style={{ color: 'var(--danger)', marginBottom: '16px', textAlign: 'center' }}>{error}</div>}
      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <input 
          type="email" 
          placeholder="Email" 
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
          {loading ? 'LOGGING IN...' : 'LOGIN'}
        </button>
      </form>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
        <Link href="/register" style={{ color: 'var(--text-secondary)' }}>Create Account</Link>
        <Link href="/forgot-password" style={{ color: 'var(--text-secondary)' }}>Forgot Password?</Link>
      </div>
    </div>
  );
}
