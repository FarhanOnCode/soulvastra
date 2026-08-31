import Link from 'next/link';
import './home.css';
import { listPublishedProducts, getHomepage } from '@/lib/db';
import ProductCard from '@/components/shop/ProductCard';

export const dynamic = 'force-dynamic';

export default function Home() {
  const hero = getHomepage();
  const collections = [
    { slug: 'shadow', name: 'SHADOW', image: 'https://images.unsplash.com/photo-1618354691438-25bc04584c23?w=800&q=85' },
    { slug: 'ronin', name: 'RONIN', image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=85' },
    { slug: 'eclipse', name: 'ECLIPSE', image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=85' },
    { slug: 'crimson', name: 'CRIMSON', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=85' },
  ];

  const products = listPublishedProducts().slice(0, 4);

  const features = [
    { title: 'Premium Cotton', copy: 'Heavyweight fabric that holds its shape and print.' },
    { title: 'High Quality Prints', copy: 'Artwork built to last wash after wash.' },
    { title: 'Perfect Fit', copy: 'Oversized and round-neck cuts made to move.' },
    { title: 'Made to Last', copy: 'Stitched for warriors, not for one season.' },
    { title: 'Limited Drops', copy: 'Once a drop is gone, it stays gone.' },
  ];

  return (
    <div className="home animate-fade-in">

      <section className="intro-section">
        <div className="intro-bg" style={{ backgroundImage: `url(${hero.imageUrl})` }} />
        <div className="intro-sun" aria-hidden="true" />
        <div className="intro-gradient" />
        <div className="intro-values" aria-hidden="true">
          <span>DISCIPLINE</span>
          <span>STRENGTH</span>
          <span>INDIVIDUALITY</span>
        </div>
        <div className="intro-content container">
          <span className="intro-eyebrow">魂 · THE SOUL VASTRA</span>
          <h1 className="intro-title display-xl">{hero.title.split('\n').map((line, index) => (
            <span key={line}>{index > 0 && <br />}{line}</span>
          ))}</h1>
          <p className="intro-subtitle">{hero.subtitle}</p>
          <div className="intro-cta">
            <Link href={hero.ctaLink || '/shop'} className="btn-primary">{hero.ctaText || 'Shop Collection'}</Link>
            <Link href="/lookbook" className="btn-ghost">Explore</Link>
          </div>
        </div>
        <div className="intro-scroll">SCROLL TO EXPLORE</div>
      </section>

      <section className="brand-statement-section">
        <div className="container container-tight text-center">
          <p className="section-eyebrow mb-4">NOT EVERY SOUL IS WORN</p>
          <h2 className="editorial-h1 mb-8" style={{ lineHeight: 1.2 }}>
            SOME ARE FORGED.
          </h2>
          <p className="brand-statement-text">
            The Soul Vastra is more than clothing. It is a way of life for silent warriors —
            those who choose purpose over noise, discipline over trend, and identity over imitation.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">COLLECTIONS</p>
              <h2 className="editorial-h2">Each Drop. A New Legacy.</h2>
            </div>
            <Link href="/shop" className="btn-text">View All</Link>
          </div>
          <div className="legacy-grid">
            {collections.map(col => (
              <Link key={col.slug} href={`/collection/${col.slug}`} className="legacy-card">
                <img src={col.image} alt={col.name} loading="lazy" />
                <div className="legacy-overlay" />
                <div className="legacy-info">
                  <h3>{col.name}</h3>
                  <span>VIEW</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-secondary">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">THE ARCHIVE</p>
              <h2 className="editorial-h2">All Prints. All Stories.</h2>
            </div>
            <Link href="/shop" className="btn-text">Shop All</Link>
          </div>
          <div className="grid grid-cols-4 product-grid">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <p className="section-eyebrow text-center mb-4">THE STANDARD</p>
          <h2 className="editorial-h2 text-center mb-12">Quality You Can Feel</h2>
          <div className="features-grid">
            {features.map(item => (
              <div key={item.title} className="feature-card">
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="story-section">
        <div className="story-visual">
          <img src="https://images.unsplash.com/photo-1531891570158-e71b35a485bc?w=1200&q=85" alt="The Soul Vastra story" />
          <div className="story-glow" aria-hidden="true" />
        </div>
        <div className="story-copy">
          <p className="section-eyebrow mb-4">OUR STORY</p>
          <h2 className="editorial-h1 mb-8">More than clothing.<br />It&apos;s a way of life.</h2>
          <p>
            We don&apos;t follow trends. We create identity. The Soul Vastra is built for silent warriors —
            people who move with discipline, carry their own code, and wear a legacy instead of a logo.
          </p>
          <Link href="/about" className="btn-text" style={{ marginTop: 'var(--space-8)' }}>Read Our Story</Link>
        </div>
      </section>

      <section className="promo-section">
        <img src="https://images.unsplash.com/photo-1478760329108-d9ea8f6c3c3d?w=1600&q=85" alt="Next drop" className="promo-bg" />
        <div className="promo-overlay" />
        <div className="promo-content">
          <h2 className="display-lg">THE NEXT DROP<br/>IS ALMOST HERE.</h2>
          <Link href="/shop" className="btn-primary mt-8">Shop Collection</Link>
        </div>
      </section>

    </div>
  );
}
