'use client';
import { useState } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import Link from 'next/link';

export default function ProfilePage() {
  const user = useSessionStore((s) => s.user);
  const login = useSessionStore((s) => s.login);
  const [message, setMessage] = useState('');

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    login({
      email: user?.email || 'guest@soulvastra.demo',
      firstName: String(form.get('first_name') || ''),
      lastName: String(form.get('last_name') || ''),
      role: user?.role || 'CUSTOMER',
    });
    setMessage('Profile updated.');
  };

  if (!user) {
    return (
      <div>
        <p style={{ color: 'var(--ash)', marginBottom: 16 }}>Sign in to manage your profile.</p>
        <Link href="/login" className="btn-primary">LOGIN</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ marginBottom: 'var(--space-8)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--border-color)' }}>
        <h1 className="editorial-h2">Personal Information</h1>
      </div>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div>
            <label className="label" style={{ display: 'block', marginBottom: 8 }}>First Name</label>
            <input name="first_name" type="text" defaultValue={user.firstName} className="form-input" />
          </div>
          <div>
            <label className="label" style={{ display: 'block', marginBottom: 8 }}>Last Name</label>
            <input name="last_name" type="text" defaultValue={user.lastName} className="form-input" />
          </div>
        </div>
        <div>
          <label className="label" style={{ display: 'block', marginBottom: 8 }}>Email Address</label>
          <input type="email" defaultValue={user.email} readOnly className="form-input" style={{ opacity: 0.5 }} />
        </div>
        {message && <p style={{ color: '#4ade80', fontSize: '0.8rem' }}>{message}</p>}
        <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>SAVE CHANGES</button>
      </form>
    </div>
  );
}
