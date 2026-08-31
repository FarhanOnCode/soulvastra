import { NextResponse } from 'next/server';
import { listProducts, searchProducts } from '@/lib/catalog';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const collection = searchParams.get('collection');
  let products = q ? searchProducts(q) : listProducts();
  if (collection) {
    const { productsByCollection } = await import('@/lib/catalog');
    products = productsByCollection(collection);
  }
  return NextResponse.json({ products });
}
