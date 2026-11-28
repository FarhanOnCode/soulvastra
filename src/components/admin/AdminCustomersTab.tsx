import React, { useState, useEffect } from 'react';
import { Users, Search, ShoppingBag, MapPin, Phone, Mail, Calendar, DollarSign } from 'lucide-react';
import { api } from '../../services/api';

export const AdminCustomersTab: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminCustomers();
      setCustomers(data);
    } catch (err: any) {
      console.error('Failed to load customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filtered = customers.filter(c => {
    const q = searchQuery.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.phone?.includes(q)
    );
  });

  const totalRevenue = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
  const totalOrders = customers.reduce((sum, c) => sum + (c.totalOrders || 0), 0);
  const averageLTV = customers.length > 0 ? Math.round(totalRevenue / customers.length) : 0;

  return (
    <div className="space-y-6 max-w-6xl animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202020] pb-5">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#C4151C]" />
            <span>Customer Relationship Directory (CRM)</span>
          </h2>
          <p className="text-xs font-mono text-gray-400 mt-1">
            Complete database of registered customers, lifetime spend (LTV), order frequency, and saved shipping profiles.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-[#0D0D0D] border border-[#202020] rounded-xl space-y-1">
          <div className="text-[10px] font-mono text-gray-500 uppercase">Registered Customers</div>
          <div className="font-mono text-2xl font-bold text-white">{customers.length}</div>
          <div className="text-[10px] font-mono text-emerald-400">Verified via Email OTP</div>
        </div>

        <div className="p-4 bg-[#0D0D0D] border border-[#202020] rounded-xl space-y-1">
          <div className="text-[10px] font-mono text-gray-500 uppercase">Average Customer LTV</div>
          <div className="font-mono text-2xl font-bold text-white">₹{averageLTV.toLocaleString('en-IN')}</div>
          <div className="text-[10px] font-mono text-gray-400">Total Lifetime Value per User</div>
        </div>

        <div className="p-4 bg-[#0D0D0D] border border-[#202020] rounded-xl space-y-1">
          <div className="text-[10px] font-mono text-gray-500 uppercase">Total User Orders</div>
          <div className="font-mono text-2xl font-bold text-white">{totalOrders}</div>
          <div className="text-[10px] font-mono text-[#C4151C]">Streetwear Enthusiasts</div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search by customer name, email address, or phone number..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-[#0D0D0D] border border-[#242424] focus:border-[#C4151C] pl-10 pr-4 py-2.5 text-xs font-mono text-white placeholder-gray-500 rounded-lg outline-none transition-colors"
        />
      </div>

      {/* Customer Table */}
      <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-gray-500">Loading customer directory...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-gray-500">
            No customers found matching &quot;{searchQuery}&quot;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#121212] border-b border-[#202020] text-gray-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Orders</th>
                  <th className="py-3 px-4">Lifetime Spend</th>
                  <th className="py-3 px-4">Member Since</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#181818] border border-[#303030] flex items-center justify-center text-[10px] text-gray-300">
                          {c.name ? c.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div>{c.name || 'Anonymous Streetwearer'}</div>
                          <div className="text-[10px] font-normal text-gray-500">{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-300">
                      <div>{c.phone || 'No phone saved'}</div>
                      <div className="text-[10px] text-gray-500">{c.addresses?.length || 0} Saved Addresses</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 bg-[#181818] border border-[#2E2E2E] rounded text-white font-bold">
                        {c.totalOrders} Orders
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white">
                      ₹{c.totalSpent.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-gray-400 text-[11px]">
                      {new Date(c.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedCustomer(c)}
                        className="px-3 py-1 bg-[#1A1A1A] hover:bg-[#252525] border border-[#333] rounded text-gray-300 hover:text-white transition-colors text-[10px]"
                      >
                        View Dossier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Dossier Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-[#0E0E0E] border border-[#2A2A2A] rounded-xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#202020]">
              <div>
                <div className="text-[10px] font-mono text-[#C4151C] uppercase tracking-widest">Customer Profile Dossier</div>
                <h3 className="font-editorial text-xl font-bold text-white">{selectedCustomer.name}</h3>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3 bg-[#121212] border border-[#202020] rounded">
                <div className="text-gray-500 uppercase text-[10px]">Email Address</div>
                <div className="text-white font-bold truncate mt-0.5">{selectedCustomer.email}</div>
              </div>
              <div className="p-3 bg-[#121212] border border-[#202020] rounded">
                <div className="text-gray-500 uppercase text-[10px]">Phone Number</div>
                <div className="text-white font-bold truncate mt-0.5">{selectedCustomer.phone || 'None provided'}</div>
              </div>
            </div>

            {/* Saved Addresses */}
            <div className="space-y-2 text-xs font-mono">
              <div className="text-gray-400 uppercase tracking-wider text-[11px] font-bold">Saved Shipping Addresses:</div>
              {selectedCustomer.addresses && selectedCustomer.addresses.length > 0 ? (
                <div className="space-y-2">
                  {selectedCustomer.addresses.map((a: any, i: number) => (
                    <div key={i} className="p-3 bg-[#121212] border border-[#202020] rounded text-gray-300">
                      <div className="font-bold text-white">{a.full_name} ({a.label})</div>
                      <div>{a.line1} {a.line2 ? `, ${a.line2}` : ''}</div>
                      <div>{a.city}, {a.state} – {a.pincode}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-gray-500 text-[11px]">No addresses saved yet.</div>
              )}
            </div>

            {/* Recent Orders */}
            <div className="space-y-2 text-xs font-mono">
              <div className="text-gray-400 uppercase tracking-wider text-[11px] font-bold">Recent Purchase Orders:</div>
              {selectedCustomer.recentOrders && selectedCustomer.recentOrders.length > 0 ? (
                <div className="space-y-2">
                  {selectedCustomer.recentOrders.map((ord: any) => (
                    <div key={ord.id} className="p-3 bg-[#121212] border border-[#202020] rounded flex items-center justify-between">
                      <div>
                        <div className="text-white font-bold">{ord.orderNumber}</div>
                        <div className="text-[10px] text-gray-500">{new Date(ord.date).toLocaleDateString('en-IN')}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-white">₹{ord.total.toLocaleString('en-IN')}</div>
                        <span className="text-[9px] uppercase px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-800/40">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-gray-500 text-[11px]">No purchase orders placed yet.</div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
