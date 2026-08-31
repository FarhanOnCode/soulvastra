'use client';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);
  const remove = useWishlistStore((s) => s.remove);
  const addItem = useCartStore((s) => s.addItem);

  const moveToCart = (item: (typeof items)[number]) => {
    addItem({
      id: `${item.slug}-M`,
      productId: item.slug,
      name: item.name,
      price: item.price,
      image: item.image,
      size: 'M',
      quantity: 1,
    });
    remove(item.id);
  };

  return (
    <div className="container" style={{ minHeight: '80vh', paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-24)' }}>
      <div style={{ paddingBottom: 'var(--space-8)', borderBottom: '1px solid var(--border-color)', marginBottom: 'var(--space-8)' }}>
        <p className="label-accent" style={{ marginBottom: 'var(--space-2)' }}>Archive</p>
        <h1 className="editorial-h1">Wishlist</h1>
      </div>

      {items.length === 0 ? (
        <div style={{ padding: 'var(--space-24) 0', textAlign: 'center' }}>
          <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginBottom: 'var(--space-8)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Your wishlist is empty.
          </p>
          <Link href="/shop" className="btn-primary">CONTINUE SHOPPING</Link>
        </div>
      ) : (
        <div className="grid grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <Link href={`/product/${item.slug}`} className="product-image-wrapper" style={{ marginBottom: 'var(--space-4)' }}>
                <img src={item.image} alt={item.name} className="product-image primary-img" />
              </Link>
              <div className="product-info" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <p className="product-category">SOUL VASTRA</p>
                <h3 style={{ marginBottom: 4 }}>{item.name}</h3>
                <p className="price" style={{ marginBottom: 'var(--space-4)' }}>₹{item.price.toLocaleString()}</p>
                <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
                  <button className="btn-primary" style={{ flex: 1, padding: 12, fontSize: '0.65rem' }} onClick={() => moveToCart(item)}>MOVE TO CART</button>
                  <button className="btn-ghost" style={{ padding: 12, fontSize: '0.65rem' }} onClick={() => remove(item.id)}>REMOVE</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
