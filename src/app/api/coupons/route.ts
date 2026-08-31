import { NextResponse } from 'next/server';
import { applyCoupon } from '@/lib/catalog';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code') || '';
  const subtotal = Number(searchParams.get('subtotal') || 0);
  const shipping = Number(searchParams.get('shipping') || 0);
  const result = applyCoupon(code, subtotal, shipping);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result);
}
