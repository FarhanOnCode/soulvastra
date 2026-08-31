import { NextResponse } from 'next/server';
import { applyStoreCoupon } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code') || '';
  const subtotal = Number(searchParams.get('subtotal') || 0);
  const shipping = Number(searchParams.get('shipping') || 0);
  const result = applyStoreCoupon(code, subtotal, shipping);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result);
}
