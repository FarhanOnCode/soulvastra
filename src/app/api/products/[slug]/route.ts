import { NextResponse } from 'next/server';
import { getStoreProduct, listPublishedProducts } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = getStoreProduct(slug);
  if (!product || !product.published) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  const related = listPublishedProducts()
    .filter((item) => item.slug !== product.slug)
    .slice(0, 4);
  return NextResponse.json({ product, related });
}
