export default function ShippingReturnsPage() {
  return (
    <div className="container mt-16 mb-16">
      <div style={{ maxWidth: '800px', margin: '0 auto', color: 'var(--silver)', lineHeight: 1.8 }}>
        <h1 className="text-center mb-12" style={{ fontFamily: 'var(--font-display)', color: 'var(--off-white)' }}>Shipping & Returns</h1>
        
        <h2 style={{ color: 'var(--off-white)', marginBottom: '16px', marginTop: '32px' }}>Shipping Policy</h2>
        <p className="mb-4">All orders are processed within 24-48 hours. Orders placed on weekends or holidays will be processed on the next business day.</p>
        <ul style={{ paddingLeft: '24px', marginBottom: '24px' }}>
          <li>Standard Shipping (5-7 business days): ₹100</li>
          <li>Free Standard Shipping on orders over ₹999</li>
        </ul>
        
        <h2 style={{ color: 'var(--off-white)', marginBottom: '16px', marginTop: '32px' }}>Return Policy</h2>
        <p className="mb-4">We want you to be completely satisfied with your purchase. If you are not, you may return it within 14 days of delivery for a full refund or exchange.</p>
        <p className="mb-4">To be eligible for a return, your item must be:</p>
        <ul style={{ paddingLeft: '24px', marginBottom: '24px' }}>
          <li>Unworn, unwashed, and in its original condition</li>
          <li>Have all original tags attached</li>
          <li>In its original packaging</li>
        </ul>
        <p>To initiate a return, please contact our support team at support@soulvastra.com.</p>
      </div>
    </div>
  );
}
