'use client';
import { useEffect, useState } from 'react';
import { X, Star } from 'lucide-react';
import { storeRequest } from '@/lib/storeClient';
import type { StoreReview } from '@/lib/db';

export default function AdminReviews() {
  const [reviews, setReviews] = useState<StoreReview[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadReviews() {
    setLoading(true);
    const res = await storeRequest<{ data: StoreReview[] }>('reviews', 'list');
    setReviews(res.data || []);
    setLoading(false);
  }

  useEffect(() => { loadReviews(); }, []);

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Reviews Moderation</h1>
          <p>Approve and feature customer product reviews</p>
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? <div style={{ padding: '32px', textAlign: 'center' }}>Loading...</div> : (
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
              {reviews.map((review) => (
                <tr key={review.id}>
                  <td>
                    <div>
                      <strong>{review.customerName}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ash)' }}>{review.customerEmail}</div>
                    </div>
                  </td>
                  <td>{review.productName}</td>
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
                      onClick={() => storeRequest('reviews', 'update', { id: review.id, payload: { is_approved: !review.is_approved } }).then(loadReviews)}
                      className={`status-badge ${review.is_approved ? 'status-active' : 'status-inactive'}`}
                      style={{ cursor: 'pointer', border: 'none', background: review.is_approved ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)' }}
                    >
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </button>
                  </td>
                  <td>
                    <button
                      onClick={() => storeRequest('reviews', 'update', { id: review.id, payload: { is_featured: !review.is_featured } }).then(loadReviews)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: review.is_featured ? '#facc15' : 'var(--ash)' }}
                    >
                      <Star size={18} fill={review.is_featured ? 'currentColor' : 'none'} />
                    </button>
                  </td>
                  <td>
                    <button onClick={async () => { if (confirm('Delete this review?')) { await storeRequest('reviews', 'delete', { id: review.id }); loadReviews(); } }} style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer' }}>
                      <X size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {reviews.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--ash)', padding: '32px' }}>No reviews found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
