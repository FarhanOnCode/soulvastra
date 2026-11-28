import React, { useState, useEffect } from 'react';
import { Star, Check, Trash2, ShieldCheck, MessageSquare, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';

export const AdminReviewsTab: React.FC = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminReviews();
      setReviews(data);
    } catch (err: any) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleToggleVerify = async (id: string, currentVerified: boolean) => {
    try {
      await api.verifyAdminReview(id, !currentVerified);
      setReviews(prev => prev.map(r => r.id === id ? { ...r, is_verified: !currentVerified ? 1 : 0 } : r));
    } catch (err: any) {
      alert(err.message || 'Failed to update review status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this customer review?')) return;
    try {
      await api.deleteAdminReview(id);
      setReviews(prev => prev.filter(r => r.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete review');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202020] pb-5">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white flex items-center gap-2.5">
            <Star className="w-6 h-6 text-yellow-400 fill-current" />
            <span>Community Reviews &amp; UGC Moderation</span>
          </h2>
          <p className="text-xs font-mono text-gray-400 mt-1">
            Moderate owner reviews, verify purchase provenance, monitor fit feedback metrics, and filter spam.
          </p>
        </div>

        <div className="text-xs font-mono text-gray-400">
          <span>{reviews.length} Total Verified Reviews</span>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-gray-500">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-gray-500">
            No customer reviews submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#121212] border-b border-[#202020] text-gray-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Article</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Review Content</th>
                  <th className="py-3 px-4">Author</th>
                  <th className="py-3 px-4">Fit Feedback</th>
                  <th className="py-3 px-4">Verified</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white max-w-[160px] truncate">
                      {r.product_name || r.product_id}
                    </td>
                    <td className="py-3.5 px-4 text-yellow-400 font-bold whitespace-nowrap">
                      {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                    </td>
                    <td className="py-3.5 px-4 text-gray-300 max-w-xs">
                      <div className="font-bold text-white text-[11px] truncate">{r.title}</div>
                      <div className="text-gray-400 text-[10px] line-clamp-2 mt-0.5">&ldquo;{r.body}&rdquo;</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-300 whitespace-nowrap">
                      <div>{r.user_name || r.title || 'Verified Owner'}</div>
                      <div className="text-[10px] text-gray-500">{new Date(r.created_at).toLocaleDateString('en-IN')}</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-400 capitalize">
                      {r.fit_feedback || 'runs oversized'}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleVerify(r.id, Boolean(r.is_verified))}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors ${
                          r.is_verified
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40'
                            : 'bg-zinc-900 text-gray-500 border border-zinc-800'
                        }`}
                      >
                        {r.is_verified ? 'Verified Buyer' : 'Unverified'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-1 text-gray-500 hover:text-rose-400 transition-colors"
                        title="Delete Review"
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
