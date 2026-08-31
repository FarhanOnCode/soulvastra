'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Check, X, Star } from 'lucide-react';

export default function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadReviews();
  }, []);

  async function loadReviews() {
    setLoading(true);
    const { data } = await supabase
      .from('reviews')
      .select('*, products(name), profiles(first_name, last_name, email)')
      .order('created_at', { ascending: false });
    
    if (data) setReviews(data);
    setLoading(false);
  }

  const handleToggleApproval = async (id: string, currentStatus: boolean) => {
    await supabase.from('reviews').update({ is_approved: !currentStatus }).eq('id', id);
    loadReviews();
  };

  const handleToggleFeatured = async (id: string, currentStatus: boolean) => {
    await supabase.from('reviews').update({ is_featured: !currentStatus }).eq('id', id);
    loadReviews();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this review?')) {
      await supabase.from('reviews').delete().eq('id', id);
      loadReviews();
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Reviews Moderation</h1>
          <p>Approve and feature customer product reviews</p>
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div style={{ padding: '32px', textAlign: 'center' }}>Loading...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Product</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map(review => (
                <tr key={review.id}>
                  <td>
                    <div>
                      <strong>{review.profiles?.first_name} {review.profiles?.last_name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ash)' }}>{review.profiles?.email}</div>
                    </div>
                  </td>
                  <td>{review.products?.name}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#facc15' }}>
                      {Array(5).fill(0).map((_, i) => (
                        <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                  </td>
                  <td style={{ maxWidth: '300px' }}>
                    <p style={{ margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {review.review_text}
                    </p>
                  </td>
                  <td>
                    <button 
                      onClick={() => handleToggleApproval(review.id, review.is_approved)}
                      className={`status-badge ${review.is_approved ? 'status-active' : 'status-inactive'}`}
                      style={{ cursor: 'pointer', border: 'none', background: review.is_approved ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)' }}
                    >
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </button>
                  </td>
                  <td>
                    <button 
                      onClick={() => handleToggleFeatured(review.id, review.is_featured)}
                      style={{ 
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: review.is_featured ? '#facc15' : 'var(--ash)'
                      }}
                    >
                      <Star size={18} fill={review.is_featured ? 'currentColor' : 'none'} />
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button onClick={() => handleDelete(review.id)} style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}>
                        <X size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {reviews.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No reviews found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
