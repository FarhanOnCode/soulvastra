'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function AdminCollections() {
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({ id: '', name: '', slug: '', description: '', is_active: true });

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadCollections();
  }, []);

  async function loadCollections() {
    setLoading(true);
    const { data } = await supabase.from('collections').select('*').order('created_at', { ascending: true });
    if (data) setCollections(data);
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id) {
      await supabase.from('collections').update({
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        is_active: formData.is_active
      }).eq('id', formData.id);
    } else {
      await supabase.from('collections').insert([{
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        is_active: formData.is_active
      }]);
    }
    setIsFormOpen(false);
    setFormData({ id: '', name: '', slug: '', description: '', is_active: true });
    loadCollections();
  };

  const handleEdit = (col: any) => {
    setFormData(col);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this collection?')) {
      await supabase.from('collections').delete().eq('id', id);
      loadCollections();
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Collections</h1>
          <p>Manage product collections (e.g. Summer Drop, Best Sellers)</p>
        </div>
        <button className="btn-primary" onClick={() => { setFormData({ id: '', name: '', slug: '', description: '', is_active: true }); setIsFormOpen(true); }}>
          <Plus size={16} /> Add Collection
        </button>
      </div>

      {isFormOpen && (
        <div style={{ padding: '24px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>{formData.id ? 'Edit Collection' : 'New Collection'}</h2>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <input type="text" placeholder="Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required className="form-input" />
              <input type="text" placeholder="Slug" value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} required className="form-input" />
            </div>
            <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="form-input" rows={3}></textarea>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} /> Active
            </label>
            <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
              <button type="submit" className="btn-primary">Save</button>
              <button type="button" className="btn-secondary" onClick={() => setIsFormOpen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-table-container">
        {loading ? (
          <div style={{ padding: '32px', textAlign: 'center' }}>Loading...</div>
        ) : (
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
              {collections.map(col => (
                <tr key={col.id}>
                  <td>{col.name}</td>
                  <td>{col.slug}</td>
                  <td>
                    <span className={`status-badge ${col.is_active ? 'status-active' : 'status-inactive'}`}>
                      {col.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button onClick={() => handleEdit(col)} style={{ color: 'var(--silver)', background: 'none', border: 'none', cursor: 'pointer' }}><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(col.id)} style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {collections.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No collections found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
