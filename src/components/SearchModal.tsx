import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, ArrowRight, Tag } from 'lucide-react';
import { Product } from '../types';
import { GarmentRenderer } from './GarmentRenderer';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onViewAllResults?: (query: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  products,
  onSelectProduct,
  onViewAllResults
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products.filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query, products]);

  const popularTags = ['Oversized', 'Heavyweight', 'Hoodie', 'Ronin', '420 GSM', 'Acid Wash'];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-start justify-center pt-20 px-4 animate-fadeIn">
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#0D0D0D] border border-[#2B2B2B] rounded-xl shadow-2xl overflow-hidden">
        
        {/* Search input bar */}
        <div className="p-4 sm:p-5 border-b border-[#222] flex items-center gap-3 bg-[#111]">
          <Search className="w-5 h-5 text-[#C4151C]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && onViewAllResults) {
                e.preventDefault();
                onViewAllResults(query.trim());
                onClose();
              }
            }}
            placeholder="Search collection, fabric, or keywords... (Enter for full page)"
            className="w-full bg-transparent text-sm sm:text-base font-mono text-white placeholder-gray-500 focus:outline-none"
          />
          {onViewAllResults && (
            <button
              type="button"
              onClick={() => {
                onViewAllResults(query.trim());
                onClose();
              }}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 bg-[#1B1B22] hover:bg-[#C4151C] text-[10px] font-mono font-bold text-zinc-300 hover:text-white rounded border border-white/10 transition-colors whitespace-nowrap"
            >
              <span>Full Search</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-gray-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Popular Tags */}
        <div className="p-4 border-b border-[#1C1C1C] flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mr-1">
            POPULAR:
          </span>
          {popularTags.map(tag => (
            <button
              key={tag}
              onClick={() => setQuery(tag)}
              className="px-2.5 py-1 text-[11px] font-mono bg-[#161616] hover:bg-[#222] text-gray-300 hover:text-white rounded border border-[#2E2E2E] transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Search Results */}
        <div className="max-h-96 overflow-y-auto p-4 divide-y divide-[#1B1B1B]">
          {query.trim() === '' ? (
            <div className="py-2 space-y-3">
              <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">
                TRENDING IN ATELIER:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {products.slice(0, 4).map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => {
                      onSelectProduct(prod);
                      onClose();
                    }}
                    className="flex items-center gap-3 p-2 rounded-lg bg-[#141414] hover:bg-[#1C1C1C] border border-[#222222] hover:border-[#C4151C]/40 cursor-pointer transition-all duration-200"
                  >
                    <div className="w-10 h-12 bg-black rounded flex items-center justify-center p-1">
                      <GarmentRenderer product={prod} view="front" className="w-8 h-10" />
                    </div>
                    <div className="overflow-hidden">
                      <h5 className="font-editorial text-xs font-bold text-white truncate hover:text-[#C4151C] transition-colors">
                        {prod.name}
                      </h5>
                      <span className="text-[10px] font-mono text-[#C4151C] font-bold">
                        ₹{prod.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center py-8 text-xs font-mono text-gray-400">
              No garments found matching "{query}".
            </p>
          ) : (
            filtered.map((prod) => (
              <div
                key={prod.id}
                onClick={() => {
                  onSelectProduct(prod);
                  onClose();
                }}
                className="py-3 flex items-center justify-between hover:bg-white/5 px-2 rounded cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-14 bg-[#070707] border border-[#222] rounded flex items-center justify-center p-1">
                    <GarmentRenderer
                      product={prod}
                      view="front"
                      className="w-10 h-12"
                    />
                  </div>
                  <div>
                    <h4 className="font-editorial text-xs font-bold text-white uppercase group-hover:text-[#C4151C] transition-colors">
                      {prod.name}
                    </h4>
                    <span className="text-[10px] font-mono text-gray-500">
                      {prod.categoryName} • {prod.weightGsm} GSM
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-white">
                    ₹{prod.price.toLocaleString('en-IN')}
                  </span>
                  <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
