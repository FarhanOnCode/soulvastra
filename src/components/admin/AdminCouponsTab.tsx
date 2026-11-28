import React, { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, Check, X, Percent, DollarSign, Calendar, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';

export const AdminCouponsTab: React.FC = () => {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  
  // Form fields
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState<number>(15);
  const [minOrder, setMinOrder] = useState<number>(1999);
  const [maxDiscount, setMaxDiscount] = useState<number>(500);
  const [usageLimit, setUsageLimit] = useState<number>(100);
  const [expiresAt, setExpiresAt] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminCoupons();
      setCoupons(data);
    } catch (err: any) {
      console.error('Failed to load coupons:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!code.trim()) {
      setErrorMsg('Coupon code is required.');
      return;
    }

    try {
      await api.createAdminCoupon({
        code: code.trim().toUpperCase(),
        type,
        value,
        minOrder,
        maxDiscount: type === 'percent' ? maxDiscount : null,
        usageLimit,
        expiresAt: expiresAt || null
      });

      setSuccessMsg(`Coupon ${code.toUpperCase()} created successfully.`);
      setIsAdding(false);
      setCode('');
      setValue(15);
      await loadCoupons();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create coupon');
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      await api.updateAdminCoupon(id, { isActive: !currentActive });
      setCoupons(prev => prev.map(c => c.id === id ? { ...c, isActive: !currentActive } : c));
    } catch (err: any) {
      alert(err.message || 'Failed to update coupon status');
    }
  };

  const handleDelete = async (id: string, couponCode: string) => {
    if (!confirm(`Are you sure you want to delete coupon ${couponCode}?`)) return;
    try {
      await api.deleteAdminCoupon(id);
      setCoupons(prev => prev.filter(c => c.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete coupon');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202020] pb-5">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white flex items-center gap-2.5">
            <Tag className="w-6 h-6 text-[#C4151C]" />
            <span>Promotion &amp; Discount Engine</span>
          </h2>
          <p className="text-xs font-mono text-gray-400 mt-1">
            Create and manage promotional discount codes, percentage drops, usage limits, and expiration.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#C4151C] hover:bg-[#A31217] text-white font-mono text-xs font-bold rounded transition-colors"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{isAdding ? 'Close Form' : 'New Promo Code'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 text-xs font-mono rounded flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Create Coupon Drawer / Form */}
      {isAdding && (
        <div className="p-6 bg-[#0E0E0E] border border-[#2A2A2A] rounded-xl space-y-4 animate-slideDown">
          <div className="font-editorial text-base font-bold text-white uppercase tracking-wider">
            Create Promotional Coupon
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-800/40 text-red-300 text-xs font-mono rounded flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div>
              <label className="block text-gray-400 uppercase mb-1">Coupon Code *</label>
              <input
                type="text"
                required
                placeholder="e.g. FIRST10, SOUL2026"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                className="w-full bg-[#161616] border border-[#333] px-3 py-2 text-white font-bold rounded outline-none focus:border-[#C4151C] uppercase"
              />
            </div>

            <div>
              <label className="block text-gray-400 uppercase mb-1">Discount Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as any)}
                className="w-full bg-[#161616] border border-[#333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
              >
                <option value="percent">Percentage Off (%)</option>
                <option value="fixed">Fixed INR Amount (₹)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-400 uppercase mb-1">
                {type === 'percent' ? 'Discount Percentage (%)' : 'Discount Amount (₹)'} *
              </label>
              <input
                type="number"
                required
                min={1}
                max={type === 'percent' ? 100 : 10000}
                value={value}
                onChange={e => setValue(Number(e.target.value))}
                className="w-full bg-[#161616] border border-[#333] px-3 py-2 text-white font-bold rounded outline-none focus:border-[#C4151C]"
              />
            </div>

            <div>
              <label className="block text-gray-400 uppercase mb-1">Minimum Order Value (₹)</label>
              <input
                type="number"
                min={0}
                value={minOrder}
                onChange={e => setMinOrder(Number(e.target.value))}
                className="w-full bg-[#161616] border border-[#333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
              />
            </div>

            {type === 'percent' && (
              <div>
                <label className="block text-gray-400 uppercase mb-1">Max Discount Cap (₹)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="Optional, e.g. 500"
                  value={maxDiscount}
                  onChange={e => setMaxDiscount(Number(e.target.value))}
                  className="w-full bg-[#161616] border border-[#333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
                />
              </div>
            )}

            <div>
              <label className="block text-gray-400 uppercase mb-1">Total Usage Limit</label>
              <input
                type="number"
                min={1}
                placeholder="e.g. 500"
                value={usageLimit}
                onChange={e => setUsageLimit(Number(e.target.value))}
                className="w-full bg-[#161616] border border-[#333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
              />
            </div>

            <div>
              <label className="block text-gray-400 uppercase mb-1">Expiration Date (Optional)</label>
              <input
                type="date"
                value={expiresAt}
                onChange={e => setExpiresAt(e.target.value)}
                className="w-full bg-[#161616] border border-[#333] px-3 py-2 text-white rounded outline-none focus:border-[#C4151C]"
              />
            </div>

            <div className="sm:col-span-3 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-[#202020] hover:bg-[#2A2A2A] text-gray-300 rounded font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-[#C4151C] hover:bg-[#A31217] text-white font-bold rounded"
              >
                Publish Coupon
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Coupons Table */}
      <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-gray-500">Loading coupons...</div>
        ) : coupons.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-gray-500">
            No active coupons found. Click &quot;New Promo Code&quot; to configure your first discount campaign.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#121212] border-b border-[#202020] text-gray-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Discount</th>
                  <th className="py-3 px-4">Min Order</th>
                  <th className="py-3 px-4">Max Cap</th>
                  <th className="py-3 px-4">Redemptions</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                      <Tag className="w-3.5 h-3.5 text-[#C4151C]" />
                      <span>{c.code}</span>
                    </td>
                    <td className="py-3.5 px-4 text-emerald-400 font-bold">
                      {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} FLAT`}
                    </td>
                    <td className="py-3.5 px-4 text-gray-300">
                      {c.minOrder ? `₹${c.minOrder.toLocaleString('en-IN')}` : 'No Minimum'}
                    </td>
                    <td className="py-3.5 px-4 text-gray-400">
                      {c.maxDiscount ? `₹${c.maxDiscount.toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-gray-300">
                      {c.usedCount} / {c.usageLimit || '∞'}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(c.id, c.isActive)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors ${
                          c.isActive
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40'
                            : 'bg-zinc-900 text-gray-500 border border-zinc-800'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(c.id, c.code)}
                        className="p-1 text-gray-500 hover:text-rose-400 transition-colors"
                        title="Delete Coupon"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
