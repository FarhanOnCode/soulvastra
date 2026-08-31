import { NextResponse } from 'next/server';
import { listPublishedProducts, productsByCollectionSlug, searchStoreProducts } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const collection = searchParams.get('collection');
  const category = searchParams.get('category');
  let products = q ? searchStoreProducts(q) : listPublishedProducts();
  if (collection) products = productsByCollectionSlug(collection);
  if (category) {
    const needle = category.replace(/-/g, ' ').toLowerCase();
    products = products.filter(
      (product) => product.category.toLowerCase() === needle || product.collection === category
    );
  }
  return NextResponse.json({ products });
}
