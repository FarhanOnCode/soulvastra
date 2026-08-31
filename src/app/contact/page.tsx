export default function ContactPage() {
  return (
    <div className="container mt-16 mb-16">
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <p className="section-eyebrow text-center mb-4">Get in Touch</p>
        <h1 className="text-center mb-12" style={{ fontFamily: 'var(--font-display)' }}>Contact Us</h1>
        
        <div style={{ backgroundColor: 'var(--black-soft)', padding: '32px', border: '1px solid var(--border-color)' }}>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <input type="text" placeholder="Name" required className="form-input" style={{ width: '100%', padding: '12px', backgroundColor: 'var(--charcoal)', border: '1px solid var(--border-color)', color: 'white' }} />
              <input type="email" placeholder="Email" required className="form-input" style={{ width: '100%', padding: '12px', backgroundColor: 'var(--charcoal)', border: '1px solid var(--border-color)', color: 'white' }} />
            </div>
            <input type="text" placeholder="Subject" required className="form-input" style={{ width: '100%', padding: '12px', backgroundColor: 'var(--charcoal)', border: '1px solid var(--border-color)', color: 'white' }} />
            <textarea placeholder="Message" required className="form-textarea" style={{ width: '100%', padding: '12px', minHeight: '150px', backgroundColor: 'var(--charcoal)', border: '1px solid var(--border-color)', color: 'white', resize: 'vertical' }} />
            <button type="submit" className="btn-primary" style={{ padding: '16px' }}>Send Message</button>
          </form>
        </div>

        <div style={{ marginTop: '48px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', textAlign: 'center' }}>
          <div>
            <h3 style={{ marginBottom: '8px' }}>Email</h3>
            <p style={{ color: 'var(--silver)' }}>support@soulvastra.com</p>
          </div>
          <div>
            <h3 style={{ marginBottom: '8px' }}>Follow Us</h3>
            <p style={{ color: 'var(--silver)' }}>@soulvastra on Instagram</p>
          </div>
        </div>
      </div>
    </div>
  );
}
