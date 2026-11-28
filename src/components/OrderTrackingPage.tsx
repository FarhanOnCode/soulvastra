import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  ArrowLeft, 
  ExternalLink,
  MessageCircle,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';

interface OrderTrackingPageProps {
  onBackToStore: () => void;
  onNavigate?: (path: string) => void;
  initialOrderNumber?: string;
}

export const OrderTrackingPage: React.FC<OrderTrackingPageProps> = ({
  onBackToStore,
  onNavigate,
  initialOrderNumber = ''
}) => {
  const [orderNumber, setOrderNumber] = useState<string>(initialOrderNumber);
  const [loading, setLoading] = useState<boolean>(false);
  const [trackingData, setTrackingData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialOrderNumber) {
      handleTrack(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  const handleTrack = async (numToTrack?: string) => {
    const target = (numToTrack || orderNumber).trim().toUpperCase();
    setError(null);

    if (!target) {
      setError('Please enter your order identifier (e.g. TSV-123456).');
      return;
    }

    try {
      setLoading(true);
      const data = await api.trackOrder(target);
      setTrackingData(data);
    } catch (err: any) {
      setError(err.message || 'No active shipment found matching that order number.');
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  };

  const getStepStatus = (stepStatus: string, currentStatus: string) => {
    const steps = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
    const currentIdx = steps.indexOf(currentStatus);
    const stepIdx = steps.indexOf(stepStatus);

    if (currentStatus === 'cancelled') return 'cancelled';
    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'current';
    return 'pending';
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-6 pb-24 animate-fadeIn">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Bar */}
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-[#1A1A1A]">
          <button
            onClick={onBackToStore}
            className="flex items-center gap-2 text-xs font-mono text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Store</span>
          </button>

          <span className="text-[10px] font-mono text-[#C4151C] tracking-widest uppercase font-bold">
            LIVE COURIER RADAR
          </span>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black/60 border border-[#282828] rounded-full text-[10px] font-mono tracking-widest text-[#C4151C] uppercase font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C4151C] animate-pulse" />
            DELHIVERY AIR EXPRESS INTEGRATION
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Track Your Consignment
          </h1>

          <p className="text-xs font-mono text-gray-400">
            Enter your order identifier sent in your confirmation email or SMS to observe real-time parcel transit.
          </p>
        </div>

        {/* Input Bar */}
        <div className="p-4 sm:p-6 bg-[#0B0B0B] border border-[#202020] rounded-2xl mb-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Enter Order ID (e.g. TSV-123456)"
                value={orderNumber}
                onChange={(e) => {
                  setOrderNumber(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
                className="w-full bg-[#141414] border border-[#2C2C2C] focus:border-[#C4151C] pl-10 pr-4 py-3 text-xs sm:text-sm font-mono text-white placeholder-gray-500 rounded-lg outline-none transition-colors uppercase"
              />
            </div>

            <button
              disabled={loading || !orderNumber.trim()}
              onClick={() => handleTrack()}
              className="px-8 py-3 bg-[#C4151C] hover:bg-[#A30F15] disabled:bg-[#161616] disabled:text-gray-600 disabled:border-transparent text-white text-xs font-mono font-bold uppercase tracking-wider rounded-lg transition-all"
            >
              {loading ? 'Tracking...' : 'Locate Order'}
            </button>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 p-3 bg-red-950/30 border border-red-800/40 rounded text-xs font-mono text-red-300">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Tracking Results Card */}
        {trackingData && (
          <div className="bg-[#090909] border border-[#222222] rounded-2xl p-6 sm:p-8 space-y-8 animate-fadeIn">
            
            {/* Header Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1C1C1C]">
              <div>
                <div className="text-xs font-mono text-gray-500 uppercase tracking-widest">Order Identifier</div>
                <div className="font-editorial text-2xl font-bold text-white tracking-wide">{trackingData.orderNumber}</div>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 text-xs font-mono font-bold rounded uppercase">
                  Status: {trackingData.status.toUpperCase()}
                </span>
                <span className="text-xs font-mono text-gray-500">
                  {new Date(trackingData.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            </div>

            {/* Courier Timeline Stepper */}
            <div className="py-4">
              <div className="text-xs font-mono text-gray-400 uppercase tracking-wider mb-6">
                Transit Progression Checklist:
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
                
                {/* Step 1: Placed */}
                <div className="p-4 bg-[#111111] border border-[#222222] rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-400 font-bold">STEP 01</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="font-editorial text-sm font-bold text-white">Order Vaulted</div>
                  <div className="text-[11px] font-mono text-gray-400">Order successfully received &amp; logged.</div>
                </div>

                {/* Step 2: Confirmed */}
                <div className="p-4 bg-[#111111] border border-[#222222] rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-400 font-bold">STEP 02</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="font-editorial text-sm font-bold text-white">Verified &amp; Cut</div>
                  <div className="text-[11px] font-mono text-gray-400">Garment inspected &amp; boxed in Mumbai.</div>
                </div>

                {/* Step 3: Dispatched */}
                <div className={`p-4 rounded-xl space-y-2 border ${
                  ['shipped', 'delivered'].includes(trackingData.status)
                    ? 'bg-[#111111] border-[#222222]'
                    : 'bg-[#0E0E0E] border-[#1C1C1C] opacity-60'
                }`}>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className={['shipped', 'delivered'].includes(trackingData.status) ? 'text-emerald-400 font-bold' : 'text-gray-500'}>
                      STEP 03
                    </span>
                    <Truck className={`w-4 h-4 ${['shipped', 'delivered'].includes(trackingData.status) ? 'text-emerald-400' : 'text-gray-600'}`} />
                  </div>
                  <div className="font-editorial text-sm font-bold text-white">Air Transit</div>
                  <div className="text-[11px] font-mono text-gray-400">Handed to Delhivery priority cargo.</div>
                </div>

                {/* Step 4: Delivered */}
                <div className={`p-4 rounded-xl space-y-2 border ${
                  trackingData.status === 'delivered'
                    ? 'bg-[#111111] border-[#222222]'
                    : 'bg-[#0E0E0E] border-[#1C1C1C] opacity-60'
                }`}>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className={trackingData.status === 'delivered' ? 'text-emerald-400 font-bold' : 'text-gray-500'}>
                      STEP 04
                    </span>
                    <CheckCircle2 className={`w-4 h-4 ${trackingData.status === 'delivered' ? 'text-emerald-400' : 'text-gray-600'}`} />
                  </div>
                  <div className="font-editorial text-sm font-bold text-white">Delivered</div>
                  <div className="text-[11px] font-mono text-gray-400">Received at delivery address.</div>
                </div>

              </div>
            </div>

            {/* Consignment Items */}
            {trackingData.items && trackingData.items.length > 0 && (
              <div className="pt-6 border-t border-[#1C1C1C]">
                <div className="text-xs font-mono text-gray-400 uppercase tracking-wider mb-4">
                  Articles in Parcel ({trackingData.items.length}):
                </div>

                <div className="space-y-3">
                  {trackingData.items.map((it: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3.5 bg-[#101010] border border-[#202020] rounded-lg text-xs font-mono">
                      <div>
                        <div className="font-bold text-white">{it.name}</div>
                        <div className="text-[11px] text-gray-400">Size: {it.size} • Color: {it.color} • Qty: {it.quantity}</div>
                      </div>
                      <span className="px-2.5 py-1 bg-[#1A1A1A] text-gray-300 rounded border border-[#303030]">
                        Verified Unit
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Timeline Events */}
            {trackingData.timeline && trackingData.timeline.length > 0 && (
              <div className="pt-6 border-t border-[#1C1C1C]">
                <div className="text-xs font-mono text-gray-400 uppercase tracking-wider mb-4">
                  Consignment Log Activity:
                </div>
                <div className="space-y-3 border-l-2 border-[#202020] ml-3 pl-4 text-xs font-mono">
                  {trackingData.timeline.map((ev: any, idx: number) => (
                    <div key={idx} className="relative space-y-0.5">
                      <div className="w-2 h-2 rounded-full bg-[#C4151C] absolute -left-[21px] top-1.5" />
                      <div className="text-white font-bold">{ev.note || `Status: ${ev.to_status}`}</div>
                      <div className="text-[10px] text-gray-500">{new Date(ev.created_at).toLocaleString('en-IN')}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Need Concierge Assistance */}
            <div className="pt-6 border-t border-[#1C1C1C] flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
              <div className="space-y-1">
                <div className="text-gray-400">
                  Have a question regarding this consignment? Our concierge team is active Mon–Sat.
                </div>
                {onNavigate && (
                  <div className="flex flex-wrap items-center gap-3 text-[11px] pt-1">
                    <a
                      href="/shipping"
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey) {
                          e.preventDefault();
                          onNavigate('/shipping');
                        }
                      }}
                      className="text-zinc-300 hover:text-white underline"
                    >
                      Shipping SLAs
                    </a>
                    <span className="text-zinc-700">•</span>
                    <a
                      href="/returns"
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey) {
                          e.preventDefault();
                          onNavigate('/returns');
                        }
                      }}
                      className="text-zinc-300 hover:text-white underline"
                    >
                      7-Day Returns &amp; Exchanges
                    </a>
                    <span className="text-zinc-700">•</span>
                    <a
                      href="/contact"
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey) {
                          e.preventDefault();
                          onNavigate('/contact');
                        }
                      }}
                      className="text-[#E11D26] hover:underline font-bold"
                    >
                      Contact Concierge
                    </a>
                  </div>
                )}
              </div>

              <a
                href="https://wa.me/919820012345?text=Hello%2C%20I%20need%20assistance%20with%20order"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-[#1A1A1A] hover:bg-emerald-950/40 text-emerald-400 border border-[#333333] hover:border-emerald-700/50 rounded transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
