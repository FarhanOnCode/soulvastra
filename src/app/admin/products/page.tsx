'use client';
import Link from 'next/link';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { createBrowserClient } from '@supabase/ssr';
import { useEffect, useState } from 'react';
import '../admin.css';

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, slug, base_price, is_published, categories(name), product_images(image_url), product_variants(sku, stock_quantity)')
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        setProducts(data.map(p => {
          const stock = p.product_variants?.reduce((sum: number, v: any) => sum + (v.stock_quantity || 0), 0) ?? 0;
          return {
            id: p.id,
            slug: p.slug,
            name: p.name,
            sku: p.product_variants?.[0]?.sku || p.slug,
            price: p.base_price,
            stock,
            status: !p.is_published ? 'Draft' : stock === 0 ? 'Out of Stock' : stock < 15 ? 'Low Stock' : 'Published',
            category: (p.categories as any)?.name || 'Uncategorized',
            image: (p.product_images as any[])?.[0]?.image_url || null,
          };
        }));
      } else {
        // Fallback demo data
        setProducts([
          { id: '1', slug: 'midnight-tee', name: 'Midnight Oversized Tee', sku: 'MT-OVR-BLK', price: 1299, stock: 145, status: 'Published', category: 'Oversized', image: null },
          { id: '2', slug: 'discipline', name: 'Discipline Round Neck', sku: 'SV-DIS-BLK', price: 1299, stock: 450, status: 'Published', category: 'Round Neck', image: null },
          { id: '3', slug: 'cyber-graphic', name: 'Cyber Graphic Tee', sku: 'CSG-BLK', price: 1499, stock: 12, status: 'Low Stock', category: 'Graphic Tees', image: null },
        ]);
      }
    } catch (err) {
      setProducts([]);
    }
    setLoading(false);
  };

  useEffect(() => { loadProducts(); }, []);

  const handleDelete = async (id: string, slug: string) => {
    if (!confirm(`Delete product "${slug}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await supabase.from('product_images').delete().eq('product_id', id);
      await supabase.from('product_variants').delete().eq('product_id', id);
      await supabase.from('products').delete().eq('id', id);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert('Failed to delete product.');
    }
    setDeleting(null);
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const statusClass = (s: string) => ({
    'Published': 'status-active',
    'Draft': 'status-draft',
    'Low Stock': 'status-low-stock',
    'Out of Stock': 'status-out-of-stock',
  }[s] || 'status-draft');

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
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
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
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    <img
                      src={p.image || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=80&q=70'}
                      alt={p.name}
                      style={{ width: '44px', height: '52px', objectFit: 'cover', display: 'block' }}
                    />
                  </td>
                  <td>
                    <div className="font-medium">{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--ash)', marginTop: '2px' }}>{p.sku}</div>
                  </td>
                  <td>{p.category}</td>
                  <td className="font-medium">₹{p.price?.toLocaleString()}</td>
                  <td style={{ color: p.stock < 15 ? '#fb923c' : 'inherit' }}>{p.stock}</td>
                  <td>
                    <span className={`status-badge ${statusClass(p.status)}`}>{p.status}</span>
                  </td>
                  <td>
                    <div className="admin-actions">
                      <Link href={`/admin/products/${p.id}`} className="action-btn" title="Edit">
                        <Edit size={15} />
                      </Link>
                      <button
                        className="action-btn danger"
                        title="Delete"
                        onClick={() => handleDelete(p.id, p.name)}
                        disabled={deleting === p.id}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
