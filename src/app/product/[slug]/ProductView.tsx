'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Minus, Plus } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import ProductCard from '@/components/shop/ProductCard';
import Link from 'next/link';
import type { Product } from '@/lib/catalog';

export default function ProductView({ product, related }: { product: Product; related: Product[] }) {
  const firstAvailable = product.sizes.find((size) => (product.stock?.[size] ?? 1) > 0) || product.sizes[0] || 'M';
  const [selectedSize, setSelectedSize] = useState<string | null>(firstAvailable);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>('details');
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.items.some((i) => i.id === product.id));
  const router = useRouter();

  const stockForSize = selectedSize ? product.stock?.[selectedSize] : undefined;
  const soldOut = selectedSize ? (stockForSize ?? 1) <= 0 : true;
  const maxQty = Math.max(1, stockForSize ?? 9);

  const addToCart = () => {
    if (!selectedSize || soldOut) return;
    addItem({
      id: `${product.slug}-${selectedSize}`,
      productId: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      size: selectedSize,
      quantity,
    });
  };

  const buyNow = () => {
    addToCart();
    if (!selectedSize || soldOut) return;
    useCartStore.getState().closeCart();
    router.push('/checkout');
  };

  return (
    <div className="product-page container">
      <div className="breadcrumb">
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / <span>{product.name}</span>
      </div>

      <div className="product-layout">
        <div className="product-gallery-scroll">
          {product.images.map((img, i) => (
            <img key={i} src={img} className="gallery-image" alt={`${product.name} ${i + 1}`} />
          ))}
        </div>

        <div className="product-details-sticky">
          <div className="product-details">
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

            <p className="product-description-short">{product.description}</p>
            <div className="product-divider" />

            <div>
              <div className="size-header">
                <span className="size-label">Select Size</span>
                {selectedSize && stockForSize != null && (
                  <span style={{ fontSize: '0.68rem', color: stockForSize < 8 ? 'var(--red)' : 'var(--ash)' }}>
                    {stockForSize > 0 ? `${stockForSize} in stock` : 'Sold out'}
                  </span>
                )}
              </div>
              <div className="sizes">
                {product.sizes.map((s) => {
                  const qty = product.stock?.[s] ?? 1;
                  return (
                    <button
                      key={s}
                      className={`size-btn-editorial ${selectedSize === s ? 'selected' : ''}`}
                      onClick={() => { setSelectedSize(s); setQuantity(1); }}
                      disabled={qty <= 0}
                      style={qty <= 0 ? { opacity: 0.35, textDecoration: 'line-through' } : undefined}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="product-divider" />

            <div className="quantity-section">
              <span className="quantity-label">Quantity</span>
              <div className="qty-controls">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={14} strokeWidth={2} /></button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(Math.min(maxQty, quantity + 1))}><Plus size={14} strokeWidth={2} /></button>
              </div>
            </div>

            <div className="product-actions">
              <button className="btn-primary add-to-cart-btn" onClick={addToCart} disabled={soldOut}>
                {soldOut ? 'SOLD OUT' : 'ADD TO CART'}
              </button>
              <button className="btn-ghost" onClick={buyNow} disabled={soldOut} style={{ padding: '14px 18px', fontSize: '0.68rem' }}>
                BUY NOW
              </button>
              <button
                className="icon-btn-large"
                aria-label="Wishlist"
                onClick={() => toggleWish({ id: product.id, slug: product.slug, name: product.name, price: product.price, image: product.images[0] })}
                style={{ color: wished ? 'var(--red)' : undefined }}
              >
                <Heart size={18} strokeWidth={1.5} fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="product-accordions mt-8">
              {[
                { key: 'details', label: 'Details & Materials', content: <ul><li>{product.material}</li><li>{product.gsm}</li><li>{product.fit}</li></ul> },
                { key: 'care', label: 'Care Instructions', content: <p>{product.care}</p> },
                { key: 'shipping', label: 'Shipping & Returns', content: <p>Free standard shipping on orders over ₹999. Delivers in 3–5 business days. Returns within 14 days.</p> },
              ].map(({ key, label, content }) => (
                <div key={key} className="accordion-item">
                  <button className="accordion-btn" onClick={() => setOpenAccordion(openAccordion === key ? null : key)}>
                    {label}
                    <span style={{ fontSize: '1.2rem', fontWeight: 300, color: 'var(--ash)' }}>{openAccordion === key ? '−' : '+'}</span>
                  </button>
                  {openAccordion === key && <div className="accordion-body">{content}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="recommended mt-32">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 'var(--space-8)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--space-4)' }}>
          <h2 className="editorial-h2">You May Also Like</h2>
          <Link href="/shop" className="btn-text">View All →</Link>
        </div>
        <div className="grid grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>

      <div className="mobile-sticky-cart">
        <button className="btn-primary" onClick={addToCart} disabled={soldOut} style={{ width: '100%' }}>
          {soldOut ? 'Sold Out' : `Add to Cart — ₹${(product.price * quantity).toLocaleString()}`}
        </button>
      </div>
    </div>
  );
}
