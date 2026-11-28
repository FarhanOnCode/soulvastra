import React from 'react';
import { Compass, ArrowRight, Search, ShoppingBag } from 'lucide-react';
import { PageShell } from './PageShell';

interface NotFoundPageProps {
  missingPath: string;
  title?: string;
  subtitle?: string;
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  missingPath,
  title = 'Archive Coordinate Not Found',
  subtitle = 'The garment slug or route you requested does not match an active page in the 2026 vault.',
  onNavigate,
}) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="HTTP 404 • ROUTE UNAVAILABLE"
      title={title}
      subtitle={subtitle}
      breadcrumbs={[{ label: 'Not Found' }]}
      onNavigate={onNavigate}
    >
      <div className="studio-card p-8 sm:p-14 rounded-2xl text-center max-w-2xl mx-auto space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#14141A] border border-white/10 flex items-center justify-center mx-auto text-[#E11D26]">
          <Compass className="w-8 h-8" />
        </div>

        <div className="font-mono text-xs text-zinc-500">
          Requested path: <code className="px-2 py-0.5 rounded bg-[#121216] text-zinc-300">{missingPath}</code>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="btn-sheen px-6 py-3 bg-[#C4151C] hover:bg-[#E11D26] text-white text-xs font-mono font-bold uppercase tracking-widest rounded-lg inline-flex items-center gap-2"
          >
            <span>Return Home</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <a
            href="/collections/all"
            onClick={(e) => handleLink(e, '/collections/all')}
            className="px-6 py-3 bg-[#141418] hover:bg-white/10 border border-white/15 text-white text-xs font-mono font-bold uppercase tracking-widest rounded-lg inline-flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4 text-[#E11D26]" />
            <span>Shop Archive</span>
          </a>

          <a
            href="/search"
            onClick={(e) => handleLink(e, '/search')}
            className="px-6 py-3 bg-transparent hover:bg-white/5 border border-white/15 text-zinc-300 hover:text-white text-xs font-mono font-bold uppercase tracking-widest rounded-lg inline-flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Search Catalog</span>
          </a>
        </div>
      </div>
    </PageShell>
  );
};
