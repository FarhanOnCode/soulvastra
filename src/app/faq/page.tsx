export default function FAQPage() {
  const faqs = [
    { q: "What is your return policy?", a: "We accept returns within 14 days of delivery. Items must be unworn, unwashed, and in their original condition with all tags attached." },
    { q: "How long does shipping take?", a: "Standard shipping takes 5-7 business days. Priority shipping takes 2-3 business days. Orders are processed within 24-48 hours." },
    { q: "Do you ship internationally?", a: "Currently, we only ship within India. We are working on expanding our shipping options globally." },
    { q: "How do your clothes fit?", a: "Our signature oversized tees are designed to have a relaxed, dropped-shoulder fit. We recommend ordering your true size for the intended oversized look, or sizing down if you prefer a standard fit." },
    { q: "How should I care for my garments?", a: "Machine wash cold inside out with like colors. Tumble dry low or hang dry to preserve the print and fabric quality. Do not iron directly on graphics." }
  ];

  return (
    <div className="container mt-16 mb-16">
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <p className="section-eyebrow text-center mb-4">Support</p>
        <h1 className="text-center mb-12" style={{ fontFamily: 'var(--font-display)' }}>FAQ</h1>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {faqs.map((faq, i) => (
            <div key={i} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>{faq.q}</h3>
              <p style={{ color: 'var(--silver)', lineHeight: 1.6 }}>{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
