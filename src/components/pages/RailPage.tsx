import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Product, CategoryItem, CatalogSettings, ProductCategory } from '../../types';
import { PageShell } from './PageShell';
import { ProductRail } from '../ProductRail';

interface RailPageProps {
  products: Product[];
  categories: CategoryItem[];
  catalogSettings: CatalogSettings | null;
  currentCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity?: number, thumbnail?: string) => void;
  onNavigate: (path: string) => void;
}

export const RailPage: React.FC<RailPageProps> = ({
  products,
  categories,
  catalogSettings,
  currentCategory,
  onSelectCategory,
  onAddToCart,
  onNavigate,
}) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="INTERACTIVE 3D STUDIO RACK"
      title="The Atelier Hanging Rail"
      subtitle="Drag, scroll horizontally, or inspect individual silhouettes suspended directly in 3D space."
      breadcrumbs={[{ label: '3D Atelier Rail' }]}
      onNavigate={onNavigate}
      rightSlot={
        <a
          href="/collections/all"
          onClick={(e) => handleLink(e, '/collections/all')}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#141418] hover:bg-[#C4151C] border border-white/15 hover:border-[#C4151C] text-white text-xs font-mono font-bold uppercase tracking-widest rounded-full transition-colors"
        >
          <span>Grid Archive</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      }
    >
      <div className="rounded-2xl overflow-hidden border border-white/[0.08] bg-[#060608]">
        <ProductRail
          products={products}
          categories={categories}
          catalogSettings={catalogSettings}
          currentCategory={currentCategory}
          onSelectCategory={onSelectCategory}
          onOpenProductDetail={(prod) => onNavigate(`/products/${prod.slug || prod.id}`)}
          onAddToCart={onAddToCart}
        />
      </div>
    </PageShell>
  );
};
