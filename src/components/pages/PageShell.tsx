import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageShellProps {
  badge: string;
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export const PageShell: React.FC<PageShellProps> = ({
  badge,
  title,
  subtitle,
  breadcrumbs,
  onNavigate,
  rightSlot,
  children,
}) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href?: string) => {
    if (!href) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <div className="min-h-screen bg-[#060608] text-[#F5F3EE] pt-5 sm:pt-8 pb-24 animate-fadeIn">
      <div className="max-w-7xl xl:max-w-[1380px] 2xl:max-w-[1540px] mx-auto px-3.5 sm:px-6 lg:px-8 2xl:px-10">
        {/* Accessible Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-zinc-400 mb-5">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-1 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-[#C4151C]" />
            <span>Home</span>
          </a>

          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              <ChevronRight className="w-3 h-3 text-zinc-600" />
              {crumb.href ? (
                <a
                  href={crumb.href}
                  onClick={(e) => handleLinkClick(e, crumb.href)}
                  className="hover:text-white transition-colors"
                >
                  {crumb.label}
                </a>
              ) : (
                <span className="text-zinc-200 font-semibold">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* Editorial Page Hero Card */}
        <div className="studio-card relative p-6 sm:p-10 lg:p-12 rounded-2xl overflow-hidden mb-8 sm:mb-10">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(196,21,28,0.16)_0%,transparent_70%)] pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-black/70 border border-white/15 rounded-full text-[10px] font-mono tracking-widest text-[#E11D26] uppercase font-bold mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E11D26] animate-pulse" />
                <span>{badge}</span>
              </div>

              <h1 className="font-editorial text-2xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-[#F5F3EE] leading-tight">
                {title}
              </h1>

              {subtitle && (
                <p className="mt-3 text-xs sm:text-sm font-sans text-zinc-400 leading-relaxed max-w-2xl">
                  {subtitle}
                </p>
              )}
            </div>

            {rightSlot && <div className="shrink-0">{rightSlot}</div>}
          </div>
        </div>

        {/* Dedicated Page Content */}
        {children}
      </div>
    </div>
  );
};
