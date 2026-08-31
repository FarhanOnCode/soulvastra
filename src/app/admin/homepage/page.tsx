'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { Save } from 'lucide-react';

export default function AdminHomepageCMS() {
  const [heroData, setHeroData] = useState({ title: '', subtitle: '', ctaText: '', ctaLink: '', imageUrl: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadCMS();
  }, []);

  async function loadCMS() {
    setLoading(true);
    const { data } = await supabase.from('homepage_content').select('*').eq('section', 'hero').single();
    if (data) {
      setHeroData(data.content_json);
    } else {
      // Default fallback if not set
      setHeroData({
        title: 'THE SOUL VASTRA',
        subtitle: 'Wear your legacy.',
        ctaText: 'SHOP COLLECTION',
        ctaLink: '/collection/new-arrivals',
        imageUrl: 'https://images.unsplash.com/photo-1591213954196-2d0ccb3f8d4c?w=1800&q=80'
      });
    }
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    // Check if exists
    const { data: existing } = await supabase.from('homepage_content').select('id').eq('section', 'hero').single();
    
    if (existing) {
      await supabase.from('homepage_content').update({ content_json: heroData }).eq('section', 'hero');
    } else {
      await supabase.from('homepage_content').insert([{ section: 'hero', content_json: heroData }]);
    }
    
    setSaving(false);
    alert('Homepage CMS updated successfully.');
  };

  if (loading) return <div style={{ padding: '32px' }}>Loading CMS...</div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Homepage CMS</h1>
          <p>Manage the main landing page content</p>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '32px', maxWidth: '800px' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Hero Section</h2>
        
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Hero Title</label>
            <input type="text" value={heroData.title} onChange={e => setHeroData({...heroData, title: e.target.value})} className="form-input full-width" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Hero Subtitle</label>
            <input type="text" value={heroData.subtitle} onChange={e => setHeroData({...heroData, subtitle: e.target.value})} className="form-input full-width" required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>CTA Button Text</label>
              <input type="text" value={heroData.ctaText} onChange={e => setHeroData({...heroData, ctaText: e.target.value})} className="form-input full-width" required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>CTA Link</label>
              <input type="text" value={heroData.ctaLink} onChange={e => setHeroData({...heroData, ctaLink: e.target.value})} className="form-input full-width" required />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Background Image URL</label>
            <input type="url" value={heroData.imageUrl} onChange={e => setHeroData({...heroData, imageUrl: e.target.value})} className="form-input full-width" required />
          </div>
          
          <div style={{ marginTop: '16px' }}>
            <p style={{ color: 'var(--ash)', fontSize: '0.9rem', marginBottom: '8px' }}>Image Preview:</p>
            <img src={heroData.imageUrl} alt="Hero Preview" style={{ width: '100%', height: '200px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
          </div>

          <button type="submit" disabled={saving} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px' }}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Hero Section'}
          </button>
        </form>
      </div>
    </div>
  );
}
