'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { storeRequest } from '@/lib/storeClient';
import type { StoreProduct } from '@/lib/db';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState('');
  const router = useRouter();
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    params.then(({ id: productId }) => {
      setId(productId);
      storeRequest<{ data: StoreProduct }>('products', 'get', { id: productId })
        .then((res) => setProduct(res.data))
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoading(false));
    });
  }, [params]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSaving(true);
    setError('');
    try {
      await storeRequest('products', 'update', {
        id,
        payload: {
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: Number(product.price),
          compareAt: product.compareAt,
          category: product.category,
          collection: product.collection,
          published: product.published,
          isFeatured: product.isFeatured,
          isBestseller: product.isBestseller,
          isNew: product.isNew,
          stock: product.stock,
          sizes: product.sizes,
        },
      });
      router.push('/admin/products');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed');
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: '32px' }}>Loading...</div>;
  if (!product) return <div style={{ padding: '32px' }}>{error || 'Product not found.'}</div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <Link href="/admin/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--silver)', marginBottom: '16px', textDecoration: 'none' }}>
            <ArrowLeft size={16} /> Back to Products
          </Link>
          <h1>Edit Product</h1>
        </div>
      </div>

      {error && <p style={{ color: 'var(--red)', marginBottom: 16 }}>{error}</p>}

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Basic Details</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Product Name</label>
              <input type="text" value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} className="form-input full-width" required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Slug</label>
              <input type="text" value={product.slug} onChange={(e) => setProduct({ ...product, slug: e.target.value })} className="form-input full-width" required />
            </div>
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px' }}>Description</label>
            <textarea value={product.description || ''} onChange={(e) => setProduct({ ...product, description: e.target.value })} className="form-input full-width" rows={4} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Price (₹)</label>
              <input type="number" value={product.price} onChange={(e) => setProduct({ ...product, price: Number(e.target.value) })} className="form-input full-width" required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Compare At (₹)</label>
              <input type="number" value={product.compareAt || ''} onChange={(e) => setProduct({ ...product, compareAt: e.target.value ? Number(e.target.value) : null })} className="form-input full-width" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Category</label>
              <select value={product.category} onChange={(e) => setProduct({ ...product, category: e.target.value })} className="form-input full-width">
                <option>Oversized</option>
                <option>Round Neck</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Inventory</h2>
          <table className="admin-table">
            <thead>
              <tr><th>Size</th><th>Stock</th></tr>
            </thead>
            <tbody>
              {product.sizes.map((size) => (
                <tr key={size}>
                  <td>{size}</td>
                  <td>
                    <input
                      type="number"
                      className="form-input"
                      value={product.stock[size] ?? 0}
                      onChange={(e) => setProduct({ ...product, stock: { ...product.stock, [size]: Number(e.target.value) } })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Status & Visibility</h2>
          <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={product.published} onChange={(e) => setProduct({ ...product, published: e.target.checked })} /> Published
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={product.isFeatured} onChange={(e) => setProduct({ ...product, isFeatured: e.target.checked })} /> Featured
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={product.isBestseller} onChange={(e) => setProduct({ ...product, isBestseller: e.target.checked })} /> Best Seller
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={product.isNew} onChange={(e) => setProduct({ ...product, isNew: e.target.checked })} /> New Drop
            </label>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '16px', fontSize: '1rem', width: '200px' }}>
          {saving ? 'Saving...' : 'Save Product'}
        </button>
      </form>
    </div>
  );
}
