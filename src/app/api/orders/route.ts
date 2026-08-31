import { NextResponse } from 'next/server';
import { placeOrder } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = placeOrder({
      items: Array.isArray(body.items) ? body.items : [],
      couponCode: body.couponCode,
      paymentMethod: body.paymentMethod,
      address: body.address || {},
      demoPaid: Boolean(body.demoPaid),
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ order: result.order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  }
}
