'use client';
import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { storeRequest } from '@/lib/storeClient';

type Variant = {
  id: string;
  productName: string;
  sku: string;
  size: string;
  stock_quantity: number;
  originalStock: number;
  low_stock_threshold: number;
};

export default function AdminInventory() {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  async function loadInventory() {
    setLoading(true);
    const res = await storeRequest<{ data: Variant[] }>('inventory', 'list');
    setVariants(res.data || []);
    setLoading(false);
  }

  useEffect(() => { loadInventory(); }, []);

  const handleStockChange = (index: number, value: string) => {
    const next = [...variants];
    next[index].stock_quantity = parseInt(value) || 0;
    setVariants(next);
  };

  const handleSave = async (index: number) => {
    const variant = variants[index];
    setSaving(variant.id);
    await storeRequest('inventory', 'update', { id: variant.id, payload: { stock_quantity: variant.stock_quantity } });
    const next = [...variants];
    next[index].originalStock = variant.stock_quantity;
    setVariants(next);
    setSaving(null);
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Inventory</h1>
          <p>Manage product stock levels</p>
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? <div style={{ padding: '32px', textAlign: 'center' }}>Loading...</div> : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Size</th>
                <th>Stock Level</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant, index) => {
                const isChanged = variant.stock_quantity !== variant.originalStock;
                const isLow = variant.stock_quantity <= variant.low_stock_threshold;
                return (
                  <tr key={variant.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isLow && <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--red)' }} title="Low Stock" />}
                        {variant.productName}
                      </div>
                    </td>
                    <td>{variant.sku}</td>
                    <td>{variant.size}</td>
                    <td>
                      <input
                        type="number"
                        value={variant.stock_quantity}
                        onChange={(e) => handleStockChange(index, e.target.value)}
                        className="form-input"
                        style={{ width: '100px', borderColor: isChanged ? 'var(--silver)' : 'var(--border-color)' }}
                      />
                    </td>
                    <td>
                      {isChanged && (
                        <button onClick={() => handleSave(index)} disabled={saving === variant.id} style={{ color: '#4ade80', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Save size={16} /> {saving === variant.id ? 'Saving' : 'Save'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {variants.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No inventory items found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
