import '@/app/shop/shop.css';
import { listPublishedProducts } from '@/lib/db';
import ProductCard from '@/components/shop/ProductCard';

export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const needle = slug.replace(/-/g, ' ');
  const products = listPublishedProducts().filter(
    (product) => product.category.toLowerCase() === needle.toLowerCase() || product.collection === slug
  );

  return (
    <div className="shop-page container mt-8 mb-16">
      <div className="shop-header">
        <div className="shop-header-left">
          <p className="shop-eyebrow">Category</p>
          <h1 style={{ fontFamily: 'var(--font-display)', textTransform: 'none' }}>{needle}</h1>
        </div>
        <span className="shop-count">{products.length} Styles</span>
      </div>
      <div className="shop-grid grid grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </div>
  );
}
