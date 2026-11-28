import React, { useEffect } from 'react';
import { X, ShieldCheck, Truck, RefreshCw, FileText, Lock, Mail } from 'lucide-react';

export type PolicyType = 'about' | 'shipping' | 'returns' | 'privacy' | 'terms' | 'contact' | null;

interface PolicyModalsProps {
  activePolicy: PolicyType;
  onClose: () => void;
}

export const PolicyModals: React.FC<PolicyModalsProps> = ({ activePolicy, onClose }) => {
  useEffect(() => {
    if (!activePolicy) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePolicy, onClose]);

  if (!activePolicy) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-fadeIn">
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-[#0D0D0D] border border-[#2E2E2E] rounded-xl shadow-2xl overflow-hidden my-auto p-6 sm:p-10">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#181818] hover:bg-[#252525] border border-[#333] text-gray-300 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {activePolicy === 'about' && (
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl font-bold uppercase text-white">About THE SOUL VASTRA</h2>
            <div className="text-xs sm:text-sm font-mono text-gray-300 space-y-3 leading-relaxed">
              <p>
                <strong>THE SOUL VASTRA</strong> is an independent high-fashion streetwear label founded on the principles of heavyweight luxury, dropped-shoulder architecture, and cultural discipline.
              </p>
              <p>
                Every piece in our catalog is custom-milled in India from 280 GSM to 420 GSM pure combed cotton loopback French Terry. We engineer garments that hold their silhouette, resist curling collar ribs, and age gracefully through artisanal garment washes.
              </p>
              <p>
                Rooted in heavyweight minimalism and uncompromising craft, we invite you to wear your legacy.
              </p>
            </div>
          </div>
        )}

        {activePolicy === 'shipping' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Truck className="w-6 h-6 text-[#C4151C]" />
              <h2 className="font-editorial text-2xl font-bold uppercase text-white">Shipping &amp; Delivery Policy</h2>
            </div>
            <div className="text-xs sm:text-sm font-mono text-gray-300 space-y-3 leading-relaxed">
              <p>• <strong>Free Express Shipping:</strong> Available on all domestic Indian orders above ₹1,999.</p>
              <p>• <strong>Standard Shipping Fee:</strong> ₹199 flat rate for orders below ₹1,999.</p>
              <p>• <strong>Dispatch Timeline:</strong> Orders are packaged in our signature matte black garment dust bags and dispatched within 24 hours of order placement.</p>
              <p>• <strong>Delivery Times:</strong> Major metro cities (Delhi NCR, Bengaluru, Hyderabad, Mumbai, Chennai) receive delivery in 2–3 business days. Rest of India delivered in 3–5 business days.</p>
              <p>• <strong>Tracking:</strong> Live real-time SMS and email tracking links are generated immediately upon courier handover.</p>
            </div>
          </div>
        )}

        {activePolicy === 'returns' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-6 h-6 text-[#C4151C]" />
              <h2 className="font-editorial text-2xl font-bold uppercase text-white">Returns &amp; Exchanges Policy</h2>
            </div>
            <div className="text-xs sm:text-sm font-mono text-gray-300 space-y-3 leading-relaxed">
              <p>• <strong>7-Day Return Window:</strong> You may request an exchange or return within 7 calendar days of delivery.</p>
              <p>• <strong>Condition:</strong> Garments must be unworn, unwashed, with all original hangtags and the protective dust bag intact.</p>
              <p>• <strong>Size Exchanges:</strong> If your oversized fit isn’t quite right, reverse pickup and replacement sizing is 100% free of charge.</p>
              <p>• <strong>Refund Processing:</strong> Refunds are credited back to the original payment source (UPI / Card / Netbanking) within 3–5 business days of inspection.</p>
            </div>
          </div>
        )}

        {activePolicy === 'privacy' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-6 h-6 text-[#C4151C]" />
              <h2 className="font-editorial text-2xl font-bold uppercase text-white">Privacy &amp; Data Security Policy</h2>
            </div>
            <div className="text-xs sm:text-sm font-mono text-gray-300 space-y-3 leading-relaxed">
              <p>• <strong>Data Collection:</strong> We collect only essential details necessary to fulfill your orders: name, shipping address, email, and phone number.</p>
              <p>• <strong>Payment Data:</strong> All card, UPI, and netbanking transactions are processed directly by PCI-DSS Level 1 certified gateways (e.g. Razorpay). We never see or store full card credentials.</p>
              <p>• <strong>No Data Selling:</strong> We never sell, rent, or lease your personal information to third-party data brokers.</p>
            </div>
          </div>
        )}

        {activePolicy === 'terms' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-6 h-6 text-[#C4151C]" />
              <h2 className="font-editorial text-2xl font-bold uppercase text-white">Terms of Service</h2>
            </div>
            <div className="text-xs sm:text-sm font-mono text-gray-300 space-y-3 leading-relaxed">
              <p>• <strong>Brand Intellectual Property:</strong> All artwork, logos, graphics, and garment designs are the proprietary intellectual property of THE SOUL VASTRA.</p>
              <p>• <strong>Pricing &amp; Taxes:</strong> All prices displayed on the store are denominated in Indian Rupees (INR) and are inclusive of Goods &amp; Services Tax (GST).</p>
              <p>• <strong>Limited Drops:</strong> Select archive releases are produced in limited batches; items in your cart are not reserved until checkout is complete.</p>
            </div>
          </div>
        )}

        {activePolicy === 'contact' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="w-6 h-6 text-[#C4151C]" />
              <h2 className="font-editorial text-2xl font-bold uppercase text-white">Contact &amp; Concierge</h2>
            </div>
            <div className="text-xs sm:text-sm font-mono text-gray-300 space-y-3 leading-relaxed">
              <p>We are here to assist with sizing consultations, custom batch orders, and order inquiries.</p>
              <p>• <strong>Email:</strong> concierge@thesoulvastra.com</p>
              <p>• <strong>WhatsApp Support:</strong> +91 98200 12345 (10:00 AM – 7:00 PM IST)</p>
              <p>• <strong>Flagship Studio:</strong> Studio 4, The Mill Compound, Lower Parel, Maharashtra 400013</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
