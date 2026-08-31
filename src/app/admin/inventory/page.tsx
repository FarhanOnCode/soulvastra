'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Save } from 'lucide-react';

export default function AdminInventory() {
  const [variants, setVariants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadInventory();
  }, []);

  async function loadInventory() {
    setLoading(true);
    // Fetch product variants joined with products
    const { data } = await supabase
      .from('product_variants')
      .select('*, products(name)')
      .order('created_at', { ascending: false });
    
    if (data) {
      setVariants(data.map(v => ({...v, originalStock: v.stock_quantity})));
    }
    setLoading(false);
  }

  const handleStockChange = (index: number, value: string) => {
    const newVariants = [...variants];
    newVariants[index].stock_quantity = parseInt(value) || 0;
    setVariants(newVariants);
  };

  const handleSave = async (index: number) => {
    setSaving(true);
    const variant = variants[index];
    await supabase.from('product_variants').update({ stock_quantity: variant.stock_quantity }).eq('id', variant.id);
    
    // Update local state to reflect it's saved
    const newVariants = [...variants];
    newVariants[index].originalStock = variant.stock_quantity;
    setVariants(newVariants);
    setSaving(false);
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
        {loading ? (
          <div style={{ padding: '32px', textAlign: 'center' }}>Loading...</div>
        ) : (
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
                        {isLow && <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--red)' }} title="Low Stock"></span>}
                        {variant.products?.name}
                      </div>
                    </td>
                    <td>{variant.sku}</td>
                    <td>{variant.size}</td>
                    <td>
                      <input 
                        type="number" 
                        value={variant.stock_quantity} 
                        onChange={e => handleStockChange(index, e.target.value)} 
                        className="form-input" 
                        style={{ width: '100px', borderColor: isChanged ? 'var(--silver)' : 'var(--border-color)' }}
                      />
                    </td>
                    <td>
                      {isChanged && (
                        <button 
                          onClick={() => handleSave(index)} 
                          disabled={saving}
                          style={{ color: '#4ade80', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Save size={16} /> Save
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {variants.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No inventory items found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
