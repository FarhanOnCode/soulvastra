'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cartStore';

export default function CartPage() {
  const router = useRouter();
  const openCart = useCartStore(state => state.openCart);

  useEffect(() => {
    // A dedicated cart page isn't needed as we have the off-canvas drawer.
    // If a user navigates to /cart, just open the drawer and redirect to shop or checkout based on cart status.
    const unsubscribe = useCartStore.subscribe((state) => {
      if (state.items.length > 0) {
        router.replace('/checkout');
      } else {
        openCart();
        router.replace('/shop');
      }
    });

    // Trigger initial check
    if (useCartStore.getState().items.length > 0) {
      router.replace('/checkout');
    } else {
      openCart();
      router.replace('/shop');
    }

    return () => unsubscribe();
  }, [router, openCart]);

  return <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading cart...</div>;
}
