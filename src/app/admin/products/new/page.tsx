'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save, Image as ImageIcon } from 'lucide-react';
import '../../admin.css';
import './new-product.css';

export default function NewProduct() {
  return (
    <div className="new-product-page">
      <div className="header-actions mb-8">
        <Link href="/admin/products" className="back-link"><ArrowLeft size={18}/> Back to Products</Link>
        <button className="btn-primary" style={{display: 'flex', alignItems: 'center', gap: '8px'}}><Save size={18}/> SAVE PRODUCT</button>
      </div>
      
      <h1>CREATE PRODUCT</h1>
      
      <div className="form-layout mt-8">
        <div className="form-main">
          <div className="form-card">
            <h2>Basic Info</h2>
            <div className="input-group">
              <label>Product Name</label>
              <input type="text" placeholder="e.g. Midnight Tokyo Tee" />
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea rows={5} placeholder="Product description..."></textarea>
            </div>
          </div>
          
          <div className="form-card mt-8">
            <h2>Pricing</h2>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
              <div className="input-group">
                <label>Selling Price (₹)</label>
                <input type="number" placeholder="1299" />
              </div>
              <div className="input-group">
                <label>Compare-at Price (₹)</label>
                <input type="number" placeholder="1999" />
              </div>
            </div>
          </div>
          
          <div className="form-card mt-8">
            <h2>Variants (Sizes)</h2>
            <div className="variants-list">
              {['XS', 'S', 'M', 'L', 'XL'].map(size => (
                <div key={size} className="variant-row" style={{display: 'grid', gridTemplateColumns: '1fr 2fr 2fr', gap: '16px'}}>
                  <div style={{display: 'flex', alignItems: 'center', fontWeight: 'bold'}}>{size}</div>
                  <div className="input-group">
                    <label>SKU</label>
                    <input type="text" placeholder={`SV-${size}`} />
                  </div>
                  <div className="input-group">
                    <label>Stock</label>
                    <input type="number" placeholder="0" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="form-sidebar">
          <div className="form-card">
            <h2>Status</h2>
            <select>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          
          <div className="form-card mt-8">
            <h2>Organization</h2>
            <div className="input-group">
              <label>Category</label>
              <select>
                <option>Oversized</option>
                <option>Graphic Tees</option>
                <option>Minimal</option>
              </select>
            </div>
          </div>
          
          <div className="form-card mt-8">
            <h2>Images</h2>
            <div className="image-upload-area">
              <ImageIcon size={32} />
              <p>Drag and drop images here</p>
              <button className="btn-secondary mt-4">Browse Files</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
