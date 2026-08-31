'use client';
import Link from 'next/link';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { storeRequest } from '@/lib/storeClient';
import type { StoreProduct } from '@/lib/db';
import '../admin.css';

function productStatus(product: StoreProduct) {
  const stock = Object.values(product.stock || {}).reduce((sum, qty) => sum + qty, 0);
  if (!product.published) return { label: 'Draft', stock };
  if (stock === 0) return { label: 'Out of Stock', stock };
  if (stock < 15) return { label: 'Low Stock', stock };
  return { label: 'Published', stock };
}

export default function AdminProducts() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await storeRequest<{ data: StoreProduct[] }>('products', 'list');
      setProducts(res.data || []);
    } catch {
      setProducts([]);
    }
    setLoading(false);
  };

  useEffect(() => { loadProducts(); }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete product "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await storeRequest('products', 'delete', { id });
      setProducts((prev) => prev.filter((product) => product.id !== id));
    } catch {
      alert('Failed to delete product.');
    }
    setDeleting(null);
  };

  const filtered = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.slug.toLowerCase().includes(search.toLowerCase()) ||
    product.category.toLowerCase().includes(search.toLowerCase())
  );

  const statusClass = (label: string) => ({
    'Published': 'status-active',
    'Draft': 'status-draft',
    'Low Stock': 'status-low-stock',
    'Out of Stock': 'status-out-of-stock',
  }[label] || 'status-draft');

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Products</h1>
          <p>{products.length} total products</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={16} /> New Product
        </Link>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <Search size={14} className="search-icon" />
          <input type="text" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--ash)' }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--ash)' }}>
            {search ? 'No products match your search.' : 'No products yet.'}
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const meta = productStatus(product);
                return (
                  <tr key={product.id}>
                    <td>
                      <img src={product.images[0]} alt={product.name} style={{ width: '44px', height: '52px', objectFit: 'cover', display: 'block' }} />
                    </td>
                    <td>
                      <div className="font-medium">{product.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--ash)', marginTop: '2px' }}>{product.slug}</div>
                    </td>
                    <td>{product.category}</td>
                    <td className="font-medium">₹{product.price?.toLocaleString()}</td>
                    <td style={{ color: meta.stock < 15 ? '#fb923c' : 'inherit' }}>{meta.stock}</td>
                    <td><span className={`status-badge ${statusClass(meta.label)}`}>{meta.label}</span></td>
                    <td>
                      <div className="admin-actions">
                        <Link href={`/admin/products/${product.id}`} className="action-btn" title="Edit"><Edit size={15} /></Link>
                        <button className="action-btn danger" title="Delete" onClick={() => handleDelete(product.id, product.name)} disabled={deleting === product.id}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
