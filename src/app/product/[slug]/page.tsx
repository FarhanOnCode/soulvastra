'use client';
import { useState, use, useEffect } from 'react';
import '../product.css';
import { Heart, Minus, Plus, Share2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>('details');
  const { addItem } = useCartStore();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function loadProduct() {
      try {
        const { data } = await supabase.from('products').select('*, product_images(*), product_variants(*)').eq('slug', slug).single();
        if (data) {
          const imgs = data.product_images?.map((img: any) => img.image_url) || [];
          setProduct({
            id: data.id,
            name: data.name,
            price: data.base_price,
            compareAt: data.compare_at_price,
            description: data.description || 'Premium heavyweight oversized tee. Drop shoulder, thick collar, designed to last.',
            images: imgs.length ? imgs : [
              'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
              'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80',
              'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=80',
            ],
            variants: data.product_variants || [],
            sizes: data.product_variants?.map((v: any) => v.size).filter(Boolean) || ['S', 'M', 'L', 'XL'],
            material: data.material || '100% Premium Cotton',
            gsm: data.gsm || '240 GSM Heavyweight',
            fit: data.fit || 'Oversized Boxy Fit',
            care: data.care_instructions || 'Machine wash cold, turn inside out',
            isNew: data.is_new_arrival
          });
          setLoading(false);
          return;
        }
      } catch (err) {}

      // Fallback
      const fallbackImages = [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
        'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80',
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=80',
      ];
      setProduct({
        id: slug,
        name: slug.replace(/-/g, ' ').toUpperCase(),
        price: 1299,
        compareAt: 1999,
        description: 'Premium heavyweight oversized tee with our signature dropped shoulder. High-density chest print on heavyweight 240 GSM combed cotton.',
        images: fallbackImages,
        variants: [],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        material: '100% Combed Cotton',
        gsm: '240 GSM Heavyweight',
        fit: 'Oversized Boxy Fit',
        care: 'Machine wash cold, turn inside out. Do not iron on print.',
        isNew: true
      });
      setLoading(false);
    }
    loadProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    const variant = product?.variants?.find((v: any) => v.size === selectedSize);
    
    addItem({
      id: `${slug}-${selectedSize}`,
      productId: product?.id || slug,
      variantId: variant?.id,
      name: product?.name,
      price: product?.price,
      image: product?.images[0],
      size: selectedSize,
      quantity,
    });
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordion(openAccordion === key ? null : key);
  };

  if (loading || !product) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--ash)', fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
          Loading…
        </p>
      </div>
    );
  }

  const relatedImages = [
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80',
    'https://images.unsplash.com/photo-1618354691438-25bc04584c23?w=500&q=80',
    'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=500&q=80',
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500&q=80',
  ];

  return (
    <div className="product-page container">

      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / <span>{product.name}</span>
      </div>

      {/* Main Layout */}
      <div className="product-layout">

        {/* Vertical Gallery (Desktop) / Swipe Gallery (Mobile) */}
        <div className="product-gallery-scroll">
          {product.images.map((img: string, i: number) => (
            <img
              key={i}
              src={img}
              className="gallery-image"
              alt={`View ${i + 1}`}
            />
          ))}
        </div>

        {/* Sticky Details */}
        <div className="product-details-sticky">
          <div className="product-details">

            {/* Header */}
            <div>
              {product.isNew && <p className="product-eyebrow">New Drop</p>}
              <div className="product-header">
                <h1 className="editorial-h2" style={{ marginBottom: 'var(--space-2)' }}>{product.name}</h1>
                <p className="product-price">
                  ₹{product.price.toLocaleString()}
                  {product.compareAt && <span className="compare-price">₹{product.compareAt.toLocaleString()}</span>}
                </p>
              </div>
            </div>

            {/* Short Description */}
            <p className="product-description-short">{product.description}</p>

            <div className="product-divider" />

            {/* Size */}
            <div>
              <div className="size-header">
                <span className="size-label">Select Size</span>
                <button className="size-guide-btn">Size Guide</button>
              </div>
              <div className="sizes">
                {product.sizes.map((s: string) => (
                  <button
                    key={s}
                    className={`size-btn-editorial ${selectedSize === s ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-divider" />

            {/* Quantity */}
            <div className="quantity-section">
              <span className="quantity-label">Quantity</span>
              <div className="qty-controls">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={14} strokeWidth={2} /></button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)}><Plus size={14} strokeWidth={2} /></button>
              </div>
            </div>

            {/* Actions */}
            <div className="product-actions">
              <button className="btn-primary add-to-cart-btn" onClick={handleAddToCart}>
                ADD TO CART
              </button>
              <button className="icon-btn-large" aria-label="Wishlist"><Heart size={18} strokeWidth={1.5} /></button>
            </div>

            {/* Accordions */}
            <div className="product-accordions mt-8">
              {[
                {
                  key: 'details',
                  label: 'Details & Materials',
                  content: (
                    <ul>
                      <li>{product.material}</li>
                      <li>{product.gsm}</li>
                      <li>{product.fit}</li>
                      <li>Reinforced collar and cuffs</li>
                      <li>High-density graphic print</li>
                    </ul>
                  )
                },
                {
                  key: 'care',
                  label: 'Care Instructions',
                  content: <p>{product.care}</p>
                },
                {
                  key: 'shipping',
                  label: 'Shipping & Returns',
                  content: <p>Free standard shipping on all orders over ₹999. Delivers within 3–5 business days. Express options available at checkout. Free returns within 15 days.</p>
                },
              ].map(({ key, label, content }) => (
                <div key={key} className="accordion-item">
                  <button
                    className="accordion-btn"
                    onClick={() => toggleAccordion(key)}
                    aria-expanded={openAccordion === key}
                  >
                    {label}
                    <span style={{ fontSize: '1.2rem', fontWeight: 300, color: 'var(--ash)' }}>
                      {openAccordion === key ? '−' : '+'}
                    </span>
                  </button>
                  {openAccordion === key && (
                    <div className="accordion-body">{content}</div>
                  )}
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

      {/* You May Also Like */}
      <div className="recommended mt-32">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 'var(--space-8)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--space-4)' }}>
          <h2 className="editorial-h2">You May Also Like</h2>
          <Link href="/shop" className="btn-text">View All →</Link>
        </div>
        <div className="grid grid-cols-4">
          {relatedImages.map((img, i) => (
            <Link key={i} href={`/product/sv-tee-${i + 1}`} className="product-card">
              <div className="product-image-wrapper">
                <img src={img} alt={`Related ${i + 1}`} className="product-image primary-img" loading="lazy" />
                <img src={relatedImages[(i+1)%relatedImages.length]} alt={`Related ${i + 1}`} className="product-image hover-img" loading="lazy" />
                <button className="quick-add-btn" onClick={e => e.preventDefault()}>Quick Add</button>
              </div>
              <div className="product-info">
                <p className="product-category">SOUL VASTRA</p>
                <h3>Legacy Tee {i + 1}</h3>
                <p className="price">₹1,299</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Sticky Mobile Add To Cart Block */}
      <div className="mobile-sticky-cart">
        <button className="btn-primary" onClick={handleAddToCart} style={{ width: '100%' }}>
          Add to Cart — ₹{(product.price * quantity).toLocaleString()}
        </button>
      </div>

    </div>
  );
}
