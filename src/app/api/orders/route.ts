import { NextResponse } from 'next/server';
import { getProduct } from '@/lib/catalog';
import { applyCoupon } from '@/lib/catalog';
import { createOrderNumber } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const priced = items.map((item: { productId: string; size: string; quantity: number; name?: string; image?: string }) => {
      const product = getProduct(item.productId);
      const qty = Math.max(1, Number(item.quantity) || 1);
      const price = product?.price ?? 0;
      return {
        id: `${item.productId}-${item.size}`,
        productId: item.productId,
        name: product?.name || item.name || 'Soul Vastra Tee',
        price,
        image: product?.images[0] || item.image || '',
        size: item.size || 'M',
        quantity: qty,
      };
    });

    const subtotal = priced.reduce((sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 999 ? 0 : 100;
    let discount = 0;
    let couponCode = '';
    if (body.couponCode) {
      const result = applyCoupon(body.couponCode, subtotal, shipping);
      if (result.ok) {
        discount = result.discount;
        couponCode = result.coupon.code;
      }
    }

    const paymentMethod = body.paymentMethod || 'UPI';
    const shippingAmount = paymentMethod === 'Cash on Delivery' ? shipping + 50 : shipping;
    const total = Math.max(0, subtotal + shippingAmount - discount);

    const order = {
      id: crypto.randomUUID(),
      orderNumber: createOrderNumber(),
      createdAt: new Date().toISOString(),
      status: 'PROCESSING',
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'PENDING' : 'PAID',
      subtotal,
      shipping: shippingAmount,
      discount,
      total,
      couponCode,
      address: body.address || {},
      items: priced,
    };

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  }
}
