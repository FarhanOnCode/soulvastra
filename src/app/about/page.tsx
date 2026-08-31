import BrandLogo from '@/components/brand/BrandLogo';

export default function AboutPage() {
  return (
    <div className="about-page">
      <section className="about-hero" style={{ position: 'relative', height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <img
            src="https://images.unsplash.com/photo-1478760329108-d9ea8f6c3c3d?w=1600&q=85"
            alt="The Soul Vastra"
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.35) contrast(1.2) grayscale(0.35)' }}
          />
        </div>
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <p className="label-accent" style={{ marginBottom: 'var(--space-4)' }}>The Manifesto</p>
          <h1 className="display-lg">MORE THAN CLOTHING.<br />IT&apos;S A WAY OF LIFE.</h1>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-tight">
          <div className="grid grid-cols-2" style={{ gap: 'var(--space-16)', alignItems: 'center' }}>
            <div>
              <h2 className="editorial-h2" style={{ marginBottom: 'var(--space-6)' }}>We don&apos;t follow trends.<br />We create identity.</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', color: 'var(--silver)', fontSize: '0.95rem', lineHeight: 1.8 }}>
                <p>
                  The Soul Vastra was forged for silent warriors. We believe what you wear should carry discipline, strength, and individuality — not the noise of a season.
                </p>
                <p>
                  Every drop is a new legacy. Heavyweight cotton, high-density prints, and designs that outlast trends. Threads of purpose. Worn by soul.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <BrandLogo href={null} variant="stamp" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-secondary section-padding">
        <div className="container-tight text-center">
          <p className="label" style={{ marginBottom: 'var(--space-4)' }}>Craftsmanship</p>
          <h2 className="editorial-h2" style={{ marginBottom: 'var(--space-8)' }}>FORGED TO LAST</h2>
          <p style={{ color: 'var(--silver)', fontSize: '1.1rem', lineHeight: 1.8, maxWidth: '600px', margin: '0 auto' }}>
            We source premium cotton and work with skilled printers so every stitch, every mark, and every seam holds. The Soul Vastra is more than a brand. Wear your legacy.
          </p>
        </div>
      </section>
    </div>
  );
}
