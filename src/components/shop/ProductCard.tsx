'use client';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import type { Product } from '@/lib/catalog';

export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.items.some((i) => i.id === product.id));

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const size =
      product.sizes.find((item) => (product.stock?.[item] ?? 1) > 0) || product.sizes[0] || 'M';
    addItem({
      id: `${product.slug}-${size}`,
      productId: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      size,
      quantity: 1,
    });
  };

  const onWish = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWish({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
    });
  };

  return (
    <Link href={`/product/${product.slug}`} className="product-card">
      <div className="product-image-wrapper">
        {product.isNew && <div className="product-badge">New</div>}
        {product.isBestseller && !product.isNew && (
          <div className="product-badge" style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.25)' }}>Best</div>
        )}
        <button className="card-wishlist" onClick={onWish} aria-label="Wishlist" style={{ color: wished ? 'var(--red)' : undefined }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
        <img src={product.images[0]} alt={product.name} className="product-image primary-img" loading="lazy" />
        <img src={product.hoverImage} alt={product.name} className="product-image hover-img" loading="lazy" />
        <button className="quick-add-btn" onClick={quickAdd}>Quick Add</button>
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="price">
          ₹{product.price.toLocaleString()}
          {product.compareAt && <span className="compare-price">₹{product.compareAt.toLocaleString()}</span>}
        </p>
      </div>
    </Link>
  );
}
