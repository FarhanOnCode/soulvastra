export default function TermsPage() {
  return (
    <div className="container mt-16 mb-16">
      <div style={{ maxWidth: '800px', margin: '0 auto', color: 'var(--silver)', lineHeight: 1.8 }}>
        <h1 className="text-center mb-12" style={{ fontFamily: 'var(--font-display)', color: 'var(--off-white)' }}>Terms of Service</h1>
        
        <h2 style={{ color: 'var(--off-white)', marginBottom: '16px', marginTop: '32px' }}>1. Acceptance of Terms</h2>
        <p className="mb-4">By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement.</p>
        
        <h2 style={{ color: 'var(--off-white)', marginBottom: '16px', marginTop: '32px' }}>2. Products and Pricing</h2>
        <p className="mb-4">All prices are subject to change without notice. We reserve the right to modify or discontinue any product without notice at any time.</p>

        <h2 style={{ color: 'var(--off-white)', marginBottom: '16px', marginTop: '32px' }}>3. User Accounts</h2>
        <p className="mb-4">You are responsible for maintaining the confidentiality of your account and password and for restricting access to your computer.</p>
      </div>
    </div>
  );
}
