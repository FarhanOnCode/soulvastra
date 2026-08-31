'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            role: 'CUSTOMER'
          }
        }
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      router.push('/account');
    } catch (err) {
      setError('Connection failed. Please check backend.');
      setLoading(false);
    }
  };

  return (
    <div className="container mt-16 mb-16" style={{ maxWidth: '400px', margin: '100px auto' }}>
      <h1 className="text-center mb-8">REGISTER</h1>
      {error && <div style={{ color: 'var(--danger)', marginBottom: '16px', textAlign: 'center' }}>{error}</div>}
      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <input 
            type="text" 
            placeholder="First Name" 
            required 
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
            style={{ padding: '12px', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'white', width: '100%' }}
          />
          <input 
            type="text" 
            placeholder="Last Name" 
            required 
            value={lastName}
            onChange={e => setLastName(e.target.value)}
            style={{ padding: '12px', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'white', width: '100%' }}
          />
        </div>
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
          {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
        </button>
      </form>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
        <Link href="/login" style={{ color: 'var(--text-secondary)' }}>Already have an account? Login</Link>
      </div>
    </div>
  );
}
