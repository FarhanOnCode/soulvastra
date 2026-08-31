'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textAlign: 'center', marginBottom: 24 }}>Reset Password</h1>
        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#4ade80', marginBottom: 16 }}>If this were live, a reset link would be emailed.</p>
            <Link href="/login" className="btn-primary">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <input type="email" placeholder="EMAIL ADDRESS" required />
            <button type="submit" className="btn-primary">Send Reset Link</button>
            <Link href="/login" style={{ color: 'var(--ash)', fontSize: '0.8rem', textAlign: 'center' }}>← Back to Login</Link>
          </form>
        )}
      </div>
    </div>
  );
}
