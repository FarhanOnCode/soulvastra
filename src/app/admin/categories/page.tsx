'use client';
import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { storeRequest } from '@/lib/storeClient';
import type { StoreCategory } from '@/lib/db';

const emptyForm = { id: '', name: '', slug: '', description: '', is_active: true };

export default function AdminCategories() {
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  async function loadCategories() {
    setLoading(true);
    const res = await storeRequest<{ data: StoreCategory[] }>('categories', 'list');
    setCategories(res.data || []);
    setLoading(false);
  }

  useEffect(() => { loadCategories(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await storeRequest('categories', formData.id ? 'update' : 'create', { id: formData.id, payload: formData });
    setIsFormOpen(false);
    setFormData(emptyForm);
    loadCategories();
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Categories</h1>
          <p>Manage product categories</p>
        </div>
        <button className="btn-primary" onClick={() => { setFormData(emptyForm); setIsFormOpen(true); }}>
          <Plus size={16} /> Add Category
        </button>
      </div>

      {isFormOpen && (
        <div style={{ padding: '24px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>{formData.id ? 'Edit Category' : 'New Category'}</h2>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <input type="text" placeholder="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value, slug: formData.id ? formData.slug : e.target.value.toLowerCase().replace(/\s+/g, '-') })} required className="form-input" />
              <input type="text" placeholder="Slug" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} required className="form-input" />
            </div>
            <textarea placeholder="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="form-input" rows={3} />
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} /> Active
            </label>
            <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
              <button type="submit" className="btn-primary">Save</button>
              <button type="button" className="btn-secondary" onClick={() => setIsFormOpen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-table-container">
        {loading ? <div style={{ padding: '32px', textAlign: 'center' }}>Loading...</div> : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>{cat.name}</td>
                  <td>{cat.slug}</td>
                  <td>
                    <span className={`status-badge ${cat.is_active ? 'status-active' : 'status-inactive'}`}>
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button onClick={() => { setFormData(cat); setIsFormOpen(true); }} style={{ color: 'var(--silver)', background: 'none', border: 'none', cursor: 'pointer' }}><Edit2 size={16} /></button>
                      <button onClick={async () => { if (confirm('Delete this category?')) { await storeRequest('categories', 'delete', { id: cat.id }); loadCategories(); } }} style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No categories found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
