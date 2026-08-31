import Link from 'next/link';
import './lookbook.css';

export default function LookbookPage() {
  const looks = [
    {
      id: 'look-1',
      title: 'SHADOW',
      image: 'https://images.unsplash.com/photo-1478760329108-d9ea8f6c3c3d?w=800&q=85',
      products: ['Eclipse Oversized', 'Lone Warrior'],
    },
    {
      id: 'look-2',
      title: 'RONIN',
      image: 'https://images.unsplash.com/photo-1618354691438-25bc04584c23?w=800&q=85',
      products: ['Shinigami', 'Discipline'],
    },
    {
      id: 'look-3',
      title: 'ECLIPSE',
      image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=85',
      products: ['Rising', 'Focus'],
    },
    {
      id: 'look-4',
      title: 'CRIMSON',
      image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=85',
      products: ['Crimson Drop', 'Dawn of Discipline'],
    }
  ];

  return (
    <div className="lookbook-page">
      <div className="container mt-8 mb-16 text-center">
        <p className="label-accent mb-4">Lookbook</p>
        <h1 className="editorial-h1 mb-4">THE RONIN EDIT</h1>
        <p style={{ color: 'var(--silver)', maxWidth: '600px', margin: '0 auto', fontSize: '0.9rem', lineHeight: 1.6 }}>
          Discipline. Strength. Individuality. A cinematic look at the warriors who wear The Soul Vastra.
        </p>
      </div>

      <div className="lookbook-grid">
        {looks.map((look) => (
          <div key={look.id} className="look-card">
            <div className="look-image-wrapper">
              <img src={look.image} alt={look.title} className="look-image" />
              <div className="look-overlay">
                <div className="look-info">
                  <h2 className="editorial-h2 mb-2" style={{ color: 'var(--white)' }}>{look.title}</h2>
                  <div className="look-products">
                    {look.products.map(p => (
                      <span key={p} className="look-product-tag">{p}</span>
                    ))}
                  </div>
                  <Link href="/shop" className="btn-primary mt-4">SHOP THE LOOK</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
