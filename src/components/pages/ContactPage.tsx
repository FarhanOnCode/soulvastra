import React, { useState } from 'react';
import { Mail, MapPin, Phone, MessageCircle, Clock, CheckCircle2, ArrowRight, Send } from 'lucide-react';
import { PageShell } from './PageShell';

interface ContactPageProps {
  onNavigate: (path: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderId, setOrderId] = useState('');
  const [topic, setTopic] = useState('Sizing & Fit Consultation');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setTicketId(`CON-${Date.now().toString().slice(-6)}`);
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="DIRECT CONCIERGE DESK"
      title="Contact & Studio Support"
      subtitle="Reach our Mumbai apparel concierge for sizing guidance, consignment updates, size exchanges, or private studio visits."
      breadcrumbs={[{ label: 'Contact Us' }]}
      onNavigate={onNavigate}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Direct Studio Channels */}
        <div className="lg:col-span-5 space-y-5">
          <div className="studio-card p-6 rounded-2xl space-y-4 text-xs font-mono">
            <h2 className="font-editorial text-xl font-bold uppercase text-white">Direct Concierge Channels</h2>

            <div className="space-y-3 text-zinc-300">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0B0B0F] border border-white/[0.08]">
                <Mail className="w-4 h-4 text-[#E11D26] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase">Email Concierge</div>
                  <a href="mailto:concierge@thesoulvastra.com" className="text-white font-bold hover:text-[#E11D26] transition-colors">
                    concierge@thesoulvastra.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0B0B0F] border border-white/[0.08]">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase">WhatsApp &amp; Voice Line</div>
                  <div className="text-white font-bold">+91 98200 12345</div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">Mon–Sat, 10:00 AM – 7:00 PM IST</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0B0B0F] border border-white/[0.08]">
                <MapPin className="w-4 h-4 text-[#E11D26] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase">Mumbai Flagship Atelier</div>
                  <div className="text-white font-bold">Studio 4, The Mill Compound</div>
                  <div className="text-zinc-400">Lower Parel, Mumbai, Maharashtra 400013</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0B0B0F] border border-white/[0.08]">
                <Clock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase">Typical Response SLA</div>
                  <div className="text-white font-bold">Under 2 Hours (Business Hours)</div>
                </div>
              </div>
            </div>

            <a
              href="https://wa.me/919820012345?text=Hello%20The%20Soul%20Vastra%20Concierge"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-lg bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-700/50 text-emerald-300 font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="studio-card p-6 rounded-2xl text-xs font-mono space-y-2.5">
            <div className="text-[10px] text-[#E11D26] font-bold uppercase tracking-widest">SELF-SERVICE FAST TRACK</div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                { label: 'Track Order', path: '/track' },
                { label: 'Size Matrix', path: '/size-guide' },
                { label: 'Returns Portal', path: '/returns' },
                { label: 'Help & FAQs', path: '/faq' },
              ].map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLink(e, item.path)}
                  className="p-2.5 rounded-lg bg-[#0B0B0F] hover:bg-white/5 border border-white/10 text-zinc-200 flex items-center justify-between transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-3 h-3 text-[#E11D26]" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Concierge Message Form */}
        <div className="lg:col-span-7 studio-card p-6 sm:p-8 rounded-2xl">
          {!ticketId ? (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
              <div className="border-b border-white/10 pb-4">
                <h2 className="font-editorial text-2xl font-bold uppercase text-white">Send a Dispatch Inquiry</h2>
                <p className="text-zinc-400 font-sans text-xs mt-1">
                  Submit a ticket to our atelier support team. Please include your TSV Order Number if inquiring about an existing parcel.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-400 mb-1.5">YOUR NAME *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Arjun Sharma"
                    className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white placeholder-zinc-600 focus:outline-none focus:border-[#C4151C]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1.5">EMAIL ADDRESS *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="arjun@example.com"
                    className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white placeholder-zinc-600 focus:outline-none focus:border-[#C4151C]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1.5">ORDER NUMBER (OPTIONAL)</label>
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                    placeholder="TSV-123456"
                    className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white uppercase placeholder-zinc-600 focus:outline-none focus:border-[#C4151C]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1.5">INQUIRY TOPIC</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white focus:outline-none focus:border-[#C4151C]"
                  >
                    <option>Sizing &amp; Fit Consultation</option>
                    <option>Order Status &amp; Shipping</option>
                    <option>7-Day Return / Size Exchange</option>
                    <option>Studio Appointment / Press</option>
                    <option>Payment &amp; Billing Question</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1.5">MESSAGE *</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your height/weight for sizing advice, or describe how our team can help..."
                  className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white placeholder-zinc-600 focus:outline-none focus:border-[#C4151C] resize-y"
                />
              </div>

              <button
                type="submit"
                className="btn-sheen px-8 py-3.5 bg-[#C4151C] hover:bg-[#E11D26] text-white font-bold uppercase tracking-widest rounded-lg inline-flex items-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Send to Concierge</span>
              </button>
            </form>
          ) : (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-950/40 border border-emerald-700/60 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-widest">
                REFERENCE: {ticketId}
              </div>
              <h3 className="font-editorial text-2xl font-bold uppercase text-white">Message Received</h3>
              <p className="text-xs font-mono text-zinc-400 max-w-md mx-auto leading-relaxed">
                Thank you, <strong className="text-white">{name}</strong>. Our Lower Parel studio desk will reply to <strong className="text-white">{email}</strong> regarding <strong className="text-white">{topic}</strong> within 2 business hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTicketId(null);
                  setMessage('');
                }}
                className="px-6 py-2.5 bg-[#141418] hover:bg-white/10 border border-white/15 text-xs font-mono font-bold uppercase rounded-lg text-white"
              >
                Send Another Inquiry
              </button>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
};
