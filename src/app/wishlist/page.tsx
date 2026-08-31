'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@supabase/ssr';
import { useCartStore } from '@/store/cartStore';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCartStore();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function loadWishlist() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('wishlists')
          .select('id, products(*, product_images(image_url))')
          .eq('user_id', user.id);
          
        if (data && data.length > 0) {
          setWishlist(data.map((w: any) => {
            const product = Array.isArray(w.products) ? w.products[0] : w.products;
            return {
              wishlist_id: w.id,
              id: product?.slug,
              name: product?.name || 'Unknown Product',
              price: product?.base_price || 0,
              image: product?.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80',
            };
          }));
        }
      }
      setLoading(false);
    }
    loadWishlist();
  }, [supabase]);

  const removeFromWishlist = async (wishlistId: string) => {
    setWishlist(prev => prev.filter(w => w.wishlist_id !== wishlistId));
    await supabase.from('wishlists').delete().eq('id', wishlistId);
  };

  const moveToCart = (item: any) => {
    addItem({
      id: `${item.id}-M`,
      productId: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      size: 'M',
      quantity: 1
    });
    removeFromWishlist(item.wishlist_id);
  };

  if (loading) return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--ash)', fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
        Loading wishlist…
      </p>
    </div>
  );

  return (
    <div className="container" style={{ minHeight: '80vh', paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-24)' }}>
      <div style={{ paddingBottom: 'var(--space-8)', borderBottom: '1px solid var(--border-color)', marginBottom: 'var(--space-8)' }}>
        <p className="label-accent" style={{ marginBottom: 'var(--space-2)' }}>Archive</p>
        <h1 className="editorial-h1">Wishlist</h1>
      </div>
      
      {wishlist.length === 0 ? (
        <div style={{ padding: 'var(--space-24) 0', textAlign: 'center' }}>
          <p style={{ color: 'var(--ash)', fontSize: '0.85rem', marginBottom: 'var(--space-8)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Your wishlist is empty.
          </p>
          <Link href="/shop" className="btn-primary">CONTINUE SHOPPING</Link>
        </div>
      ) : (
        <div className="grid grid-cols-4">
          {wishlist.map(item => (
            <div key={item.wishlist_id} className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="product-image-wrapper" style={{ marginBottom: 'var(--space-4)' }}>
                <img src={item.image} alt={item.name} className="product-image primary-img" loading="lazy" />
              </div>
              <div className="product-info" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <p className="product-category">SOUL VASTRA</p>
                <h3 style={{ marginBottom: '4px' }}>{item.name}</h3>
                <p className="price" style={{ marginBottom: 'var(--space-4)' }}>₹{item.price.toLocaleString()}</p>
                
                <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
                  <button className="btn-primary" style={{ flex: 1, padding: '12px', fontSize: '0.65rem' }} onClick={() => moveToCart(item)}>MOVE TO CART</button>
                  <button className="btn-ghost" style={{ padding: '12px', fontSize: '0.65rem' }} onClick={() => removeFromWishlist(item.wishlist_id)}>REMOVE</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
