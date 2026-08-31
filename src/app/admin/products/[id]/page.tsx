'use client';
import { useState, useEffect, use } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function loadData() {
      // Load Categories
      const { data: catData } = await supabase.from('categories').select('*');
      if (catData) setCategories(catData);

      // Load Product
      const { data: prodData } = await supabase.from('products').select('*').eq('id', id).single();
      if (prodData) setProduct(prodData);

      // Load Variants
      const { data: varData } = await supabase.from('product_variants').select('*').eq('product_id', id);
      if (varData) setVariants(varData);

      // Load Images
      const { data: imgData } = await supabase.from('product_images').select('*').eq('product_id', id).order('display_order');
      if (imgData) setImages(imgData);

      setLoading(false);
    }
    loadData();
  }, [id, supabase]);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    // Update Product Details
    await supabase.from('products').update({
      name: product.name,
      slug: product.slug,
      description: product.description,
      base_price: product.base_price,
      compare_at_price: product.compare_at_price,
      category_id: product.category_id,
      is_published: product.is_published,
      is_featured: product.is_featured,
      is_best_seller: product.is_best_seller
    }).eq('id', id);

    // Update Variants (just stock and price for simplicity in this view)
    for (const v of variants) {
      if (v.id) {
        await supabase.from('product_variants').update({
          stock_quantity: v.stock_quantity,
          price: v.price
        }).eq('id', v.id);
      } else {
        await supabase.from('product_variants').insert([{
          product_id: id,
          sku: v.sku,
          size: v.size,
          price: v.price,
          stock_quantity: v.stock_quantity
        }]);
      }
    }

    setSaving(false);
    alert('Product updated successfully!');
    router.push('/admin/products');
  };

  const updateVariant = (index: number, field: string, value: any) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setVariants(newVariants);
  };

  const addVariant = () => {
    setVariants([...variants, { sku: `SKU-${Date.now()}`, size: 'New', price: product.base_price, stock_quantity: 0 }]);
  };

  if (loading) return <div style={{ padding: '32px' }}>Loading...</div>;
  if (!product) return <div style={{ padding: '32px' }}>Product not found.</div>;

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

      <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        {/* Basic Details */}
        <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Basic Details</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Product Name</label>
              <input type="text" value={product.name} onChange={e => setProduct({...product, name: e.target.value})} className="form-input full-width" required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Slug</label>
              <input type="text" value={product.slug} onChange={e => setProduct({...product, slug: e.target.value})} className="form-input full-width" required />
            </div>
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px' }}>Description</label>
            <textarea value={product.description || ''} onChange={e => setProduct({...product, description: e.target.value})} className="form-input full-width" rows={4} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Base Price (₹)</label>
              <input type="number" value={product.base_price} onChange={e => setProduct({...product, base_price: e.target.value})} className="form-input full-width" required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Compare At Price (₹)</label>
              <input type="number" value={product.compare_at_price || ''} onChange={e => setProduct({...product, compare_at_price: e.target.value})} className="form-input full-width" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>Category</label>
              <select value={product.category_id || ''} onChange={e => setProduct({...product, category_id: e.target.value})} className="form-input full-width">
                <option value="">Select Category</option>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Variants & Inventory */}
        <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Variants & Inventory</h2>
            <button type="button" onClick={addVariant} className="btn-secondary" style={{ padding: '8px 16px' }}><Plus size={16} /> Add Variant</button>
          </div>
          
          <table className="admin-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Size</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v, idx) => (
                <tr key={idx}>
                  <td><input type="text" value={v.sku} onChange={e => updateVariant(idx, 'sku', e.target.value)} className="form-input" disabled={!!v.id} /></td>
                  <td><input type="text" value={v.size} onChange={e => updateVariant(idx, 'size', e.target.value)} className="form-input" disabled={!!v.id} /></td>
                  <td><input type="number" value={v.price || product.base_price} onChange={e => updateVariant(idx, 'price', e.target.value)} className="form-input" /></td>
                  <td><input type="number" value={v.stock_quantity} onChange={e => updateVariant(idx, 'stock_quantity', e.target.value)} className="form-input" /></td>
                  <td>
                     {!v.id && <button type="button" onClick={() => setVariants(variants.filter((_, i) => i !== idx))} style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Status */}
        <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '24px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Status & Visibility</h2>
          <div style={{ display: 'flex', gap: '32px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={product.is_published} onChange={e => setProduct({...product, is_published: e.target.checked})} /> Published
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={product.is_featured} onChange={e => setProduct({...product, is_featured: e.target.checked})} /> Featured
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={product.is_best_seller} onChange={e => setProduct({...product, is_best_seller: e.target.checked})} /> Best Seller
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
