'use client';
import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { storeRequest } from '@/lib/storeClient';
import type { StoreCollection } from '@/lib/db';

const emptyForm = { id: '', name: '', slug: '', description: '', is_active: true };

export default function AdminCollections() {
  const [collections, setCollections] = useState<StoreCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  async function loadCollections() {
    setLoading(true);
    const res = await storeRequest<{ data: StoreCollection[] }>('collections', 'list');
    setCollections(res.data || []);
    setLoading(false);
  }

  useEffect(() => { loadCollections(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await storeRequest('collections', formData.id ? 'update' : 'create', { id: formData.id, payload: formData });
    setIsFormOpen(false);
    setFormData(emptyForm);
    loadCollections();
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Collections</h1>
          <p>Manage product collections (e.g. Summer Drop, Best Sellers)</p>
        </div>
        <button className="btn-primary" onClick={() => { setFormData(emptyForm); setIsFormOpen(true); }}>
          <Plus size={16} /> Add Collection
        </button>
      </div>

      {isFormOpen && (
        <div style={{ padding: '24px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>{formData.id ? 'Edit Collection' : 'New Collection'}</h2>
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
              {collections.map((col) => (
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
                      <button onClick={() => { setFormData(col); setIsFormOpen(true); }} style={{ color: 'var(--silver)', background: 'none', border: 'none', cursor: 'pointer' }}><Edit2 size={16} /></button>
                      <button onClick={async () => { if (confirm('Delete this collection?')) { await storeRequest('collections', 'delete', { id: col.id }); loadCollections(); } }} style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {collections.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No collections found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
