import React from 'react';
import { X, Printer, Download, ShieldCheck } from 'lucide-react';
import { Order } from '../../types';

interface AdminInvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export const AdminInvoiceModal: React.FC<AdminInvoiceModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceNumber = `INV-${order.orderNumber}`;
  const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn print:p-0 print:bg-white print:static print:inset-auto">
      
      {/* Container */}
      <div className="relative w-full max-w-3xl bg-[#0D0D0D] print:bg-white text-white print:text-black border border-[#262626] print:border-none rounded-xl print:rounded-none shadow-2xl p-6 sm:p-10 space-y-6">
        
        {/* Top Controls (Hidden on Print) */}
        <div className="flex items-center justify-between pb-4 border-b border-[#202020] print:hidden">
          <div className="flex items-center gap-2 text-xs font-mono text-[#C4151C] uppercase font-bold">
            <Printer className="w-4 h-4" />
            <span>Official Tax Packing Slip &amp; Invoice</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#C4151C] hover:bg-[#A31217] text-white font-mono text-xs font-bold rounded transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ========================================================
            PRINTABLE TAX INVOICE CONTENT
        ======================================================== */}
        <div className="space-y-6 font-mono text-xs">
          
          {/* Brand Header */}
          <div className="flex items-start justify-between pb-6 border-b border-[#242424] print:border-gray-300">
            <div>
              <div className="font-editorial text-2xl font-bold tracking-[0.2em] text-white print:text-black">
                THE SOUL <span className="text-[#C4151C] print:text-red-700">V</span>ASTRA
              </div>
              <div className="text-[10px] text-gray-400 print:text-gray-600 tracking-widest uppercase mt-0.5">
                HAUTE HEAVYWEIGHT STREETWEAR ATELIER
              </div>
              <div className="text-[10px] text-gray-500 print:text-gray-600 mt-2 space-y-0.5">
                <div>Studio 4, Mathuradas Mills Compound, Lower Parel</div>
                <div>Mumbai, Maharashtra – 400013, India</div>
                <div>GSTIN: 27AABCT1337Q1Z4 • PAN: AABCT1337Q</div>
                <div>concierge@thesoulvastra.com • +91 98200 12345</div>
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="px-3 py-1 bg-[#1A1A1A] print:bg-gray-100 border border-[#333] print:border-gray-300 rounded inline-block text-[10px] font-bold text-[#C4151C] print:text-red-700 uppercase">
                ORIGINAL FOR RECIPIENT
              </div>
              <div className="text-sm font-bold text-white print:text-black mt-2">{invoiceNumber}</div>
              <div className="text-[11px] text-gray-400 print:text-gray-600">Order: {order.orderNumber}</div>
              <div className="text-[11px] text-gray-400 print:text-gray-600">Date: {orderDate}</div>
              <div className="text-[11px] text-gray-400 print:text-gray-600">Place of Supply: {order.customer?.state || 'Maharashtra'}</div>
            </div>
          </div>

          {/* Customer Shipping & Billing Details */}
          <div className="grid grid-cols-2 gap-6 p-4 bg-[#111] print:bg-gray-50 border border-[#222] print:border-gray-300 rounded-lg">
            <div>
              <div className="text-[10px] text-gray-500 print:text-gray-600 uppercase font-bold tracking-wider mb-1">
                Billed &amp; Dispatched To:
              </div>
              <div className="font-bold text-white print:text-black text-sm">{order.customer?.fullName}</div>
              <div className="text-gray-300 print:text-gray-700 mt-1 leading-relaxed text-[11px]">
                {order.customer?.address}
                {order.customer?.apartment ? `, ${order.customer.apartment}` : ''}
                <br />
                {order.customer?.city}, {order.customer?.state} – {order.customer?.pincode}
                <br />
                Phone: {order.customer?.phone}
                <br />
                Email: {order.customer?.email}
              </div>
            </div>

            <div>
              <div className="text-[10px] text-gray-500 print:text-gray-600 uppercase font-bold tracking-wider mb-1">
                Payment &amp; Courier Logistics:
              </div>
              <div className="text-gray-300 print:text-gray-700 text-[11px] space-y-1">
                <div>Payment Method: <span className="font-bold text-white print:text-black uppercase">{order.paymentMethod}</span></div>
                <div>Payment Status: <span className="font-bold text-emerald-400 print:text-emerald-700 uppercase">{order.paymentStatus}</span></div>
                <div>Carrier Partner: <span className="font-bold text-white print:text-black">Delhivery Express Air Cargo</span></div>
                <div>AWB Tracking: <span className="font-bold text-white print:text-black">{order.trackingNumber || 'DELHIVERY-PRIORITY'}</span></div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto border border-[#222] print:border-gray-300 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#141414] print:bg-gray-100 border-b border-[#222] print:border-gray-300 text-gray-400 print:text-gray-700 text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Article &amp; Description</th>
                  <th className="py-2.5 px-3">HSN</th>
                  <th className="py-2.5 px-3">Size / Color</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Total (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A] print:divide-gray-200 text-[11px]">
                {order.items?.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-3 text-gray-500">{idx + 1}</td>
                    <td className="py-3 px-3 font-bold text-white print:text-black">
                      {it.title || 'Heavyweight Streetwear Tee'}
                    </td>
                    <td className="py-3 px-3 text-gray-400 print:text-gray-600">61091000</td>
                    <td className="py-3 px-3 text-gray-300 print:text-gray-700">
                      {it.size} / {it.color}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-white print:text-black">{it.quantity}</td>
                    <td className="py-3 px-3 text-right font-mono text-gray-300 print:text-gray-700">
                      ₹{it.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white print:text-black">
                      ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Financial Calculation Totals */}
          <div className="flex justify-end">
            <div className="w-72 space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-400 print:text-gray-600">
                <span>Subtotal (Net):</span>
                <span className="font-mono text-white print:text-black">₹{order.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#C4151C] print:text-red-700">
                  <span>Promotional Discount:</span>
                  <span className="font-mono">-₹{order.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-400 print:text-gray-600">
                <span>Express Air Shipping:</span>
                <span className="font-mono text-emerald-400 print:text-emerald-700 font-bold">
                  {order.shipping === 0 ? 'FREE' : `₹${order.shipping}`}
                </span>
              </div>
              <div className="flex justify-between text-gray-400 print:text-gray-600">
                <span>GST (12% Included):</span>
                <span className="font-mono text-white print:text-black">₹{order.tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-[#262626] print:border-gray-400 flex justify-between font-bold text-sm">
                <span className="text-white print:text-black">Total Invoice Value:</span>
                <span className="font-mono text-[#C4151C] print:text-black text-base">₹{order.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Footer Directives */}
          <div className="pt-6 border-t border-[#202020] print:border-gray-300 text-[10px] text-gray-500 print:text-gray-600 space-y-1">
            <div className="font-bold text-gray-400 print:text-black uppercase">Terms of Delivery &amp; Reverse Return:</div>
            <div>• All articles are strictly manufactured from custom-milled 280–420 GSM loopback cotton.</div>
            <div>• Returns or exchanges accepted within 7 days of package delivery. Tags must remain uncut.</div>
            <div>• This is a computer generated invoice and requires no physical signature under Indian IT Act.</div>
          </div>

        </div>
      </div>
    </div>
  );
};
