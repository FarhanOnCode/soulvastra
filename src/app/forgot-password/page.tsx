'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/account/reset-password`,
      });
      if (error) { setError(error.message); }
      else { setSent(true); }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        <p style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--red)', marginBottom: '1rem', textAlign: 'center' }}>
          Account
        </p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 600, textAlign: 'center', color: 'var(--off-white)', marginBottom: '2rem', textTransform: 'none' }}>
          Reset Password
        </h1>

        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#4ade80', marginBottom: '1rem' }}>✓ Password reset link sent!</p>
            <p style={{ color: 'var(--silver)', fontSize: '0.85rem', marginBottom: '2rem' }}>
              Check your email inbox for a link to reset your password.
            </p>
            <Link href="/login" className="btn-primary">Back to Login</Link>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--silver)', fontSize: '0.85rem', textAlign: 'center', marginBottom: '2rem', lineHeight: 1.7 }}>
              Enter your email address and we'll send you a link to reset your password.
            </p>
            {error && <div style={{ color: 'var(--red)', marginBottom: '16px', fontSize: '0.82rem', textAlign: 'center' }}>{error}</div>}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input
                type="email"
                placeholder="EMAIL ADDRESS"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '14px' }}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <Link href="/login" style={{ color: 'var(--ash)', fontSize: '0.8rem' }}>← Back to Login</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
