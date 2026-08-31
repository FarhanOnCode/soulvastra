'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { storeRequest } from '@/lib/storeClient';
import '../../admin.css';
import './new-product.css';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function NewProduct() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '1999',
    compareAt: '',
    category: 'Oversized',
    collection: 'shadow',
    published: true,
    isNew: true,
    isBestseller: false,
    image: '',
  });
  const [stock, setStock] = useState<Record<string, string>>({ S: '12', M: '20', L: '18', XL: '10', XXL: '6' });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const images = form.image ? [form.image] : undefined;
      await storeRequest('products', 'create', {
        payload: {
          name: form.name,
          description: form.description,
          price: Number(form.price),
          compareAt: form.compareAt ? Number(form.compareAt) : null,
          category: form.category,
          collection: form.collection,
          published: form.published,
          isNew: form.isNew,
          isBestseller: form.isBestseller,
          images,
          stock: Object.fromEntries(SIZES.map((size) => [size, Number(stock[size] || 0)])),
          sizes: SIZES,
        },
      });
      router.push('/admin/products');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save product');
      setSaving(false);
    }
  };

  return (
    <form className="new-product-page" onSubmit={handleSave}>
      <div className="header-actions mb-8">
        <Link href="/admin/products" className="back-link"><ArrowLeft size={18} /> Back to Products</Link>
        <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} disabled={saving}>
          <Save size={18} /> {saving ? 'SAVING...' : 'SAVE PRODUCT'}
        </button>
      </div>

      <h1>CREATE PRODUCT</h1>
      {error && <p style={{ color: 'var(--red)', marginTop: 12 }}>{error}</p>}

      <div className="form-layout mt-8">
        <div className="form-main">
          <div className="form-card">
            <h2>Basic Info</h2>
            <div className="input-group">
              <label>Product Name</label>
              <input type="text" required placeholder="e.g. Midnight Tokyo Tee" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea rows={5} placeholder="Product description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>

          <div className="form-card mt-8">
            <h2>Pricing</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="input-group">
                <label>Selling Price (₹)</label>
                <input type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Compare-at Price (₹)</label>
                <input type="number" value={form.compareAt} onChange={(e) => setForm({ ...form, compareAt: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="form-card mt-8">
            <h2>Variants (Sizes)</h2>
            <div className="variants-list">
              {SIZES.map((size) => (
                <div key={size} className="variant-row" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>{size}</div>
                  <div className="input-group">
                    <label>Stock</label>
                    <input type="number" value={stock[size]} onChange={(e) => setStock({ ...stock, [size]: e.target.value })} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="form-sidebar">
          <div className="form-card">
            <h2>Status</h2>
            <select value={form.published ? 'published' : 'draft'} onChange={(e) => setForm({ ...form, published: e.target.value === 'published' })}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <label style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <input type="checkbox" checked={form.isNew} onChange={(e) => setForm({ ...form, isNew: e.target.checked })} /> New drop
            </label>
            <label style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input type="checkbox" checked={form.isBestseller} onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })} /> Bestseller
            </label>
          </div>

          <div className="form-card mt-8">
            <h2>Organization</h2>
            <div className="input-group">
              <label>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>Oversized</option>
                <option>Round Neck</option>
              </select>
            </div>
            <div className="input-group">
              <label>Collection</label>
              <select value={form.collection} onChange={(e) => setForm({ ...form, collection: e.target.value })}>
                <option value="shadow">SHADOW</option>
                <option value="ronin">RONIN</option>
                <option value="eclipse">ECLIPSE</option>
                <option value="crimson">CRIMSON</option>
              </select>
            </div>
          </div>

          <div className="form-card mt-8">
            <h2>Image URL</h2>
            <div className="input-group">
              <input type="url" placeholder="https://..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            </div>
            {form.image && <img src={form.image} alt="" style={{ width: '100%', height: 140, objectFit: 'cover', marginTop: 12 }} />}
          </div>
        </div>
      </div>
    </form>
  );
}
