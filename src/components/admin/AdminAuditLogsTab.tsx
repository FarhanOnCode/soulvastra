import React, { useState, useEffect } from 'react';
import { Shield, RefreshCw, Search, Clock } from 'lucide-react';
import { api } from '../../services/api';

export const AdminAuditLogsTab: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const loadLogs = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminAuditLogs();
      setLogs(Array.isArray(data) ? data : []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filtered = logs.filter((l) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      String(l.action || '').toLowerCase().includes(q) ||
      String(l.entity_type || '').toLowerCase().includes(q) ||
      String(l.entity_id || '').toLowerCase().includes(q) ||
      String(l.details || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-6xl animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202020] pb-5">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white flex items-center gap-2.5">
            <Shield className="w-6 h-6 text-[#C4151C]" />
            <span>Admin Activity &amp; Security Audit Trail</span>
          </h2>
          <p className="text-xs font-mono text-gray-400 mt-1">
            Immutable operational history of inventory toggles, price edits, order updates, and settings changes.
          </p>
        </div>

        <button
          type="button"
          onClick={loadLogs}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#141414] hover:bg-[#1E1E1E] border border-[#2D2D2D] rounded text-xs font-mono text-gray-300 hover:text-white"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#C4151C]' : ''}`} />
          <span>Refresh Logs</span>
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by action, product SKU, order ID, or details..."
          className="w-full bg-[#0D0D0D] border border-[#242424] focus:border-[#C4151C] pl-10 pr-4 py-2.5 text-xs font-mono text-white placeholder-gray-500 rounded-lg outline-none"
        />
      </div>

      <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-gray-500">Loading audit events...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-gray-500">
            No audit events logged yet. Catalog mutations and order updates will appear here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#121212] border-b border-[#202020] text-gray-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target</th>
                  <th className="py-3 px-4">Change Payload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 text-gray-400 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-gray-600" />
                        <span>{new Date(l.created_at).toLocaleString('en-IN')}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-[#181818] border border-[#2D2D2D] rounded text-[#E11D26] font-bold uppercase text-[10px]">
                        {l.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-white font-bold">
                      {l.entity_type} • <span className="text-gray-400 font-normal">{l.entity_id}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-[11px] max-w-md truncate" title={l.details}>
                      {l.details || '—'}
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
