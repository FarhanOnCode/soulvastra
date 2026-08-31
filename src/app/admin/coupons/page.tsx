'use client';
import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { storeRequest } from '@/lib/storeClient';
import type { StoreCoupon } from '@/lib/db';

const emptyForm = { id: '', code: '', discountType: 'PERCENTAGE', discountValue: '', minOrderValue: '', is_active: true };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<StoreCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  async function loadCoupons() {
    setLoading(true);
    const res = await storeRequest<{ data: StoreCoupon[] }>('coupons', 'list');
    setCoupons(res.data || []);
    setLoading(false);
  }

  useEffect(() => { loadCoupons(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await storeRequest('coupons', formData.id ? 'update' : 'create', {
      id: formData.id,
      payload: {
        id: formData.id,
        code: formData.code,
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue || 0),
        minOrderValue: Number(formData.minOrderValue || 0),
        is_active: formData.is_active,
      },
    });
    setIsFormOpen(false);
    setFormData(emptyForm);
    loadCoupons();
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Coupons</h1>
          <p>Manage discount codes and promotions</p>
        </div>
        <button className="btn-primary" onClick={() => { setFormData(emptyForm); setIsFormOpen(true); }}>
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
                <input type="text" placeholder="e.g. WELCOME10" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} required className="form-input full-width" style={{ textTransform: 'uppercase' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Type</label>
                <select value={formData.discountType} onChange={(e) => setFormData({ ...formData, discountType: e.target.value })} className="form-input full-width">
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount (₹)</option>
                  <option value="FREE_SHIPPING">Free Shipping</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Value</label>
                <input type="number" placeholder="e.g. 10" value={formData.discountValue} onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })} required={formData.discountType !== 'FREE_SHIPPING'} className="form-input full-width" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Minimum Order Value (₹)</label>
                <input type="number" placeholder="Optional" value={formData.minOrderValue} onChange={(e) => setFormData({ ...formData, minOrderValue: e.target.value })} className="form-input full-width" />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} /> Active
            </label>
            <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
              <button type="submit" className="btn-primary">Save Coupon</button>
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
                <th>Code</th>
                <th>Type</th>
                <th>Value</th>
                <th>Min Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td style={{ fontWeight: 'bold' }}>{coupon.code}</td>
                  <td>{coupon.discountType}</td>
                  <td>
                    {coupon.discountType === 'PERCENTAGE' && `${coupon.discountValue}%`}
                    {coupon.discountType === 'FIXED' && `₹${coupon.discountValue}`}
                    {coupon.discountType === 'FREE_SHIPPING' && '-'}
                  </td>
                  <td>{coupon.minOrderValue ? `₹${coupon.minOrderValue}` : 'None'}</td>
                  <td>
                    <span className={`status-badge ${coupon.is_active ? 'status-active' : 'status-inactive'}`}>
                      {coupon.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button onClick={() => { setFormData({ id: coupon.id, code: coupon.code, discountType: coupon.discountType, discountValue: String(coupon.discountValue), minOrderValue: String(coupon.minOrderValue || ''), is_active: coupon.is_active }); setIsFormOpen(true); }} style={{ color: 'var(--silver)', background: 'none', border: 'none', cursor: 'pointer' }}><Edit2 size={16} /></button>
                      <button onClick={async () => { if (confirm('Delete this coupon?')) { await storeRequest('coupons', 'delete', { id: coupon.id }); loadCoupons(); } }} style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No coupons found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
