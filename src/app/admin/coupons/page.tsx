'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({ id: '', code: '', discount_type: 'PERCENTAGE', discount_value: '', min_order_value: '', is_active: true });

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadCoupons();
  }, []);

  async function loadCoupons() {
    setLoading(true);
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    if (data) setCoupons(data);
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      code: formData.code.toUpperCase(),
      discount_type: formData.discount_type,
      discount_value: parseFloat(formData.discount_value),
      min_order_value: formData.min_order_value ? parseFloat(formData.min_order_value) : 0,
      is_active: formData.is_active
    };

    if (formData.id) {
      await supabase.from('coupons').update(payload).eq('id', formData.id);
    } else {
      await supabase.from('coupons').insert([payload]);
    }
    
    setIsFormOpen(false);
    setFormData({ id: '', code: '', discount_type: 'PERCENTAGE', discount_value: '', min_order_value: '', is_active: true });
    loadCoupons();
  };

  const handleEdit = (coupon: any) => {
    setFormData(coupon);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this coupon?')) {
      await supabase.from('coupons').delete().eq('id', id);
      loadCoupons();
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Coupons</h1>
          <p>Manage discount codes and promotions</p>
        </div>
        <button className="btn-primary" onClick={() => { setFormData({ id: '', code: '', discount_type: 'PERCENTAGE', discount_value: '', min_order_value: '', is_active: true }); setIsFormOpen(true); }}>
          <Plus size={16} /> Add Coupon
        </button>
      </div>

      {isFormOpen && (
        <div style={{ padding: '24px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>{formData.id ? 'Edit Coupon' : 'New Coupon'}</h2>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Code</label>
                <input type="text" placeholder="e.g. WELCOME10" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} required className="form-input full-width" style={{ textTransform: 'uppercase' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Type</label>
                <select value={formData.discount_type} onChange={e => setFormData({ ...formData, discount_type: e.target.value })} className="form-input full-width">
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount (₹)</option>
                  <option value="FREE_SHIPPING">Free Shipping</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Value</label>
                <input type="number" placeholder="e.g. 10" value={formData.discount_value} onChange={e => setFormData({ ...formData, discount_value: e.target.value })} required={formData.discount_type !== 'FREE_SHIPPING'} className="form-input full-width" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Minimum Order Value (₹)</label>
                <input type="number" placeholder="Optional" value={formData.min_order_value} onChange={e => setFormData({ ...formData, min_order_value: e.target.value })} className="form-input full-width" />
              </div>
            </div>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} /> Active
            </label>

            <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
              <button type="submit" className="btn-primary">Save Coupon</button>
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
                <th>Code</th>
                <th>Type</th>
                <th>Value</th>
                <th>Min Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map(coupon => (
                <tr key={coupon.id}>
                  <td style={{ fontWeight: 'bold' }}>{coupon.code}</td>
                  <td>{coupon.discount_type}</td>
                  <td>
                    {coupon.discount_type === 'PERCENTAGE' && `${coupon.discount_value}%`}
                    {coupon.discount_type === 'FIXED' && `₹${coupon.discount_value}`}
                    {coupon.discount_type === 'FREE_SHIPPING' && '-'}
                  </td>
                  <td>{coupon.min_order_value ? `₹${coupon.min_order_value}` : 'None'}</td>
                  <td>
                    <span className={`status-badge ${coupon.is_active ? 'status-active' : 'status-inactive'}`}>
                      {coupon.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button onClick={() => handleEdit(coupon)} style={{ color: 'var(--silver)', background: 'none', border: 'none', cursor: 'pointer' }}><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(coupon.id)} style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No coupons found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
