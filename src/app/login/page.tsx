'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSessionStore } from '@/store/sessionStore';

export default function LoginPage() {
  const [email, setEmail] = useState('customer@soulvastra.demo');
  const [password, setPassword] = useState('Customer@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useSessionStore((s) => s.login);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Login failed');
      setLoading(false);
      return;
    }
    login(data.user);
    router.push(data.user.role === 'ADMIN' ? '/admin' : '/account');
  };

  return (
    <div className="container mt-16 mb-16" style={{ maxWidth: '400px', margin: '100px auto' }}>
      <h1 className="text-center mb-8">LOGIN</h1>
      <p style={{ color: 'var(--ash)', fontSize: '0.78rem', textAlign: 'center', marginBottom: 20 }}>
        Demo: customer@soulvastra.demo / Customer@123
      </p>
      {error && <div style={{ color: 'var(--danger)', marginBottom: 16, textAlign: 'center' }}>{error}</div>}
      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <input type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: 12, backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'white', width: '100%' }} />
        <input type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: 12, backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'white', width: '100%' }} />
        <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'LOGGING IN...' : 'LOGIN'}</button>
      </form>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
        <Link href="/register" style={{ color: 'var(--text-secondary)' }}>Create Account</Link>
        <Link href="/forgot-password" style={{ color: 'var(--text-secondary)' }}>Forgot Password?</Link>
      </div>
    </div>
  );
}
