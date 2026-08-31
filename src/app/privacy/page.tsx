export default function PrivacyPage() {
  return (
    <div className="container mt-16 mb-16">
      <div style={{ maxWidth: '800px', margin: '0 auto', color: 'var(--silver)', lineHeight: 1.8 }}>
        <h1 className="text-center mb-12" style={{ fontFamily: 'var(--font-display)', color: 'var(--off-white)' }}>Privacy Policy</h1>
        
        <h2 style={{ color: 'var(--off-white)', marginBottom: '16px', marginTop: '32px' }}>1. Information We Collect</h2>
        <p className="mb-4">We collect information that you provide directly to us, such as when you create an account, make a purchase, or contact us for support. This may include your name, email address, shipping address, and phone number.</p>
        
        <h2 style={{ color: 'var(--off-white)', marginBottom: '16px', marginTop: '32px' }}>2. How We Use Your Information</h2>
        <p className="mb-4">We use the information we collect to process your orders, communicate with you about your orders, and improve our services.</p>

        <h2 style={{ color: 'var(--off-white)', marginBottom: '16px', marginTop: '32px' }}>3. Data Security</h2>
        <p className="mb-4">We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction.</p>
      </div>
    </div>
  );
}
