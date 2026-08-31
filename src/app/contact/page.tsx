'use client';
import { useState } from 'react';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="container mt-16 mb-16">
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <p className="section-eyebrow text-center mb-4">Get in Touch</p>
        <h1 className="text-center mb-12" style={{ fontFamily: 'var(--font-display)' }}>Contact Us</h1>
        <div style={{ backgroundColor: 'var(--black-soft)', padding: 32, border: '1px solid var(--border-color)' }}>
          {sent ? (
            <p style={{ color: '#4ade80', textAlign: 'center' }}>Message received. We&apos;ll get back to you.</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <input type="text" placeholder="Name" required className="form-input" />
                <input type="email" placeholder="Email" required className="form-input" />
              </div>
              <input type="text" placeholder="Subject" required className="form-input" />
              <textarea placeholder="Message" required className="form-textarea" style={{ minHeight: 150, resize: 'vertical' }} />
              <button type="submit" className="btn-primary" style={{ padding: 16 }}>Send Message</button>
            </form>
          )}
        </div>
        <div style={{ marginTop: 48, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, textAlign: 'center' }}>
          <div>
            <h3 style={{ marginBottom: 8 }}>Email</h3>
            <p style={{ color: 'var(--silver)' }}>support@soulvastra.com</p>
          </div>
          <div>
            <h3 style={{ marginBottom: 8 }}>Follow Us</h3>
            <p style={{ color: 'var(--silver)' }}>@soulvastra on Instagram</p>
          </div>
        </div>
      </div>
    </div>
  );
}
