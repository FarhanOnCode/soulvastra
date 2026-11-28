import React from 'react';
import { Lock, FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import { PageShell } from './PageShell';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  onNavigate: (path: string) => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode, onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const isPrivacy = mode === 'privacy';

  const sections = isPrivacy
    ? [
        {
          heading: '1. Information We Collect',
          body: 'We collect only the essential contact and fulfillment details needed to deliver your order: full name, email address, phone number for courier alerts, and shipping destination. Passwordless OTP verification codes are cryptographically hashed and expire automatically.',
        },
        {
          heading: '2. Payment Gateway Security',
          body: 'All credit/debit card, UPI, and netbanking payments are routed directly through PCI-DSS Level 1 certified payment processors (Razorpay). THE SOUL VASTRA never accesses, logs, or stores card numbers, CVVs, or UPI PINs on its servers.',
        },
        {
          heading: '3. Local Browser Vault & Session Tokens',
          body: 'Essential storage items maintain your shopping bag, saved wishlist, and authenticated customer token across visits. We never sell, rent, or broker customer profiles to third-party advertising networks.',
        },
        {
          heading: '4. Data Deletion & Grievance Desk',
          body: 'To request export, correction, or erasure of your customer account data, email concierge@thesoulvastra.com or reach out via our Contact page.',
        },
      ]
    : [
        {
          heading: '1. Pricing, Currency & GST',
          body: 'All listed prices are in Indian Rupees (INR) and are inclusive of applicable Indian Goods & Services Tax (GSTIN 27AABCT1234Z1Z5). Promotional coupon discounts apply to eligible cart subtotals prior to dispatch.',
        },
        {
          heading: '2. Limited Archive Drop Allocation',
          body: 'Our 280–420 GSM collections are manufactured in small numbered batches. Placing an article into your Shopping Bag or Wishlist does not reserve inventory until checkout payment or COD verification is completed.',
        },
        {
          heading: '3. Brand Intellectual Property',
          body: 'All garment artwork, Veni Vidi Vici, Ronin, Tokyo Drift designs, wordmarks, and studio photography are the proprietary intellectual property of THE SOUL VASTRA and may not be reproduced commercially without written license.',
        },
        {
          heading: '4. Jurisdiction & Dispute Resolution',
          body: 'All transactions and platform terms are governed by the laws of India, with exclusive jurisdiction vested in the courts of Mumbai, Maharashtra.',
        },
      ];

  return (
    <PageShell
      badge={isPrivacy ? 'PRIVACY & SECURITY GOVERNANCE' : 'LEGAL TERMS OF SERVICE'}
      title={isPrivacy ? 'Privacy & Data Policy' : 'Terms & Conditions'}
      subtitle="Effective Archive Release 2026 • THE SOUL VASTRA (Mumbai, India)"
      breadcrumbs={[{ label: isPrivacy ? 'Privacy Policy' : 'Terms & Conditions' }]}
      onNavigate={onNavigate}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 studio-card p-6 sm:p-10 rounded-2xl space-y-6">
          <div className="flex items-center gap-2.5 text-xs font-mono text-[#E11D26] font-bold uppercase tracking-widest pb-4 border-b border-white/10">
            {isPrivacy ? <Lock className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
            <span>{isPrivacy ? 'Zero Data-Broker Pledge' : 'Official Commerce Terms'}</span>
          </div>

          <div className="space-y-6">
            {sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="font-editorial text-lg sm:text-xl font-bold uppercase text-white">{sec.heading}</h2>
                <p className="text-xs sm:text-sm font-sans text-zinc-300 leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="studio-card p-6 rounded-2xl text-xs font-mono space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase">
              <ShieldCheck className="w-4 h-4" />
              <span>POLICY DIRECTORY</span>
            </div>
            {[
              { label: 'Privacy Policy', path: '/privacy-policy' },
              { label: 'Terms & Conditions', path: '/terms' },
              { label: 'Shipping & Delivery', path: '/shipping' },
              { label: '7-Day Returns & Exchanges', path: '/returns' },
              { label: 'Contact Concierge', path: '/contact' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                className="flex items-center justify-between p-3 rounded-lg bg-[#0B0B0F] hover:bg-white/5 border border-white/10 text-zinc-200 transition-colors"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E11D26]" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
};
