import { NextResponse } from 'next/server';
import { getProduct, listProducts } from '@/lib/catalog';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  const related = listProducts()
    .filter((p) => p.slug !== product.slug)
    .slice(0, 4);
  return NextResponse.json({ product, related });
}
