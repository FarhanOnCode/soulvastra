import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  QrCode,
  Banknote,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Printer,
  Copy,
  Check,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CartItem, Order, OrderCustomer, PaymentMethod, AppliedDiscount, AddressItem } from '../../types';
import { api, getCustomerAuthToken } from '../../services/api';
import { PageShell } from './PageShell';

interface CheckoutPageProps {
  items: CartItem[];
  appliedDiscount: AppliedDiscount | null;
  onOrderCompleted: (order: Order) => void;
  onNavigate: (path: string) => void;
}

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  items,
  appliedDiscount,
  onOrderCompleted,
  onNavigate,
}) => {
  const [step, setStep] = useState<'details' | 'payment' | 'confirmation'>('details');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<AddressItem[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [customer, setCustomer] = useState<OrderCustomer>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    apartment: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  });

  useEffect(() => {
    if (getCustomerAuthToken()) {
      api
        .getCustomerProfile()
        .then((profile) => {
          if (profile) {
            setCustomer((prev) => ({
              ...prev,
              fullName: prev.fullName || profile.name || '',
              email: prev.email || profile.email || '',
              phone: prev.phone || profile.phone || '',
            }));
            if (profile.addresses && profile.addresses.length > 0) {
              setSavedAddresses(profile.addresses);
              const def = profile.addresses.find((a: AddressItem) => a.isDefault) || profile.addresses[0];
              if (def) {
                setSelectedAddressId(def.id);
                setCustomer((prev) => ({
                  ...prev,
                  fullName: def.fullName || prev.fullName,
                  address: def.line1,
                  apartment: def.line2 || '',
                  city: def.city,
                  state: def.state,
                  pincode: def.pincode,
                }));
              }
            }
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const subtotal = items.reduce((sum, item) => sum + (item.price || item.product.price) * item.quantity, 0);
  const discountAmount = appliedDiscount ? Math.round((subtotal * appliedDiscount.percent) / 100) : 0;
  const shipping = shippingMethod === 'express' ? 199 : 0;
  const total = subtotal - discountAmount + shipping;

  const validateDetails = () => {
    const errors: Record<string, string> = {};
    if (!customer.fullName.trim()) errors.fullName = 'Full name is required.';
    if (!customer.email.trim() || !customer.email.includes('@')) errors.email = 'Valid email address is required.';
    if (!customer.phone.trim() || customer.phone.length < 10) errors.phone = '10-digit mobile number is required.';
    if (!customer.address.trim()) errors.address = 'Street address is required.';
    if (!customer.city.trim()) errors.city = 'City is required.';
    if (!customer.pincode.trim() || customer.pincode.length < 6) errors.pincode = 'Valid 6-digit PIN code is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const newOrder = await api.createOrder({
        items: items.map((it) => ({
          id: it.id,
          product: it.product,
          productId: it.product?.id || it.id,
          title: it.product?.name || it.title,
          size: it.size,
          color: it.color,
          quantity: it.quantity,
          price: it.price || it.product.price,
          thumbnail: it.thumbnail,
        })),
        customer,
        paymentMethod,
        shippingMethod,
        couponCode: appliedDiscount?.code,
      } as any);

      if (paymentMethod === 'razorpay') {
        const razorpayConfig = await api.initiateRazorpayPayment(newOrder.id);
        if (razorpayConfig.keyId) {
          if (!window.Razorpay) throw new Error('Razorpay checkout could not load. Please try again.');

          const rzp = new window.Razorpay({
            key: razorpayConfig.keyId,
            amount: razorpayConfig.amount,
            currency: razorpayConfig.currency || 'INR',
            name: razorpayConfig.storeName || 'THE SOUL VASTRA',
            description: razorpayConfig.description,
            order_id: razorpayConfig.orderId,
            prefill: { name: customer.fullName, email: customer.email, contact: customer.phone },
            theme: { color: '#C4151C' },
            handler: async (response: any) => {
              try {
                await api.verifyRazorpayPayment({
                  orderId: newOrder.id,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                });
                newOrder.paymentStatus = 'paid';
                setCreatedOrder(newOrder);
                onOrderCompleted(newOrder);
                setStep('confirmation');
                try { confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } }); } catch {}
              } catch (err: any) {
                setErrorMessage(err.message || 'Payment signature verification failed.');
              }
            },
            modal: { ondismiss: () => setIsProcessing(false) },
          });
          rzp.open();
          setIsProcessing(false);
          return;
        }

        await api.verifyRazorpayPayment({
          orderId: newOrder.id,
          razorpayOrderId: razorpayConfig.orderId,
          razorpayPaymentId: `mock_pay_${Date.now()}`,
          razorpaySignature: 'simulated_signature_valid',
        });
        newOrder.paymentStatus = 'paid';
      }

      setCreatedOrder(newOrder);
      onOrderCompleted(newOrder);
      setIsProcessing(false);
      setStep('confirmation');
      try { confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } }); } catch {}
    } catch (err: any) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'Order creation failed. Please retry.');
    }
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <PageShell
      badge="ENCRYPTED CHECKOUT PIPELINE"
      title={step === 'confirmation' ? 'Order Confirmed' : 'Secure Checkout'}
      subtitle="PCI-DSS Level 1 processing with Razorpay, instant UPI, and doorstep COD across India."
      breadcrumbs={[{ label: 'Bag', href: '/cart' }, { label: 'Checkout' }]}
      onNavigate={onNavigate}
    >
      {items.length === 0 && step !== 'confirmation' ? (
        <div className="studio-card p-12 text-center rounded-2xl space-y-4">
          <ShoppingBag className="w-12 h-12 text-zinc-700 mx-auto" />
          <h2 className="font-editorial text-2xl font-bold uppercase text-white">Nothing to Check Out</h2>
          <p className="text-xs font-mono text-zinc-400">Add a 280–420 GSM garment to your bag first.</p>
          <a
            href="/collections/all"
            onClick={(e) => handleLink(e, '/collections/all')}
            className="btn-sheen inline-flex items-center gap-2 px-6 py-3 bg-[#C4151C] text-white text-xs font-mono font-bold uppercase rounded-lg"
          >
            <span>Browse Collection</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      ) : step === 'confirmation' && createdOrder ? (
        <div className="studio-card p-6 sm:p-10 rounded-2xl max-w-2xl mx-auto text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-950/40 border border-emerald-700/60 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs font-mono tracking-widest text-[#E11D26] uppercase font-bold">DISPATCH QUEUED</div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase text-white mt-1">
              Thank You, {createdOrder.customer.fullName}
            </h2>
            <p className="text-xs font-mono text-zinc-400 mt-1">
              Order Number: <strong className="text-white">{createdOrder.orderNumber}</strong>
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={`/track/${createdOrder.orderNumber}`}
              onClick={(e) => handleLink(e, `/track/${createdOrder.orderNumber}`)}
              className="btn-sheen px-6 py-3 bg-[#C4151C] text-white text-xs font-mono font-bold uppercase rounded-lg"
            >
              Track Parcel Live
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-5 py-3 bg-[#141418] border border-white/15 text-xs font-mono text-zinc-200 rounded-lg inline-flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 studio-card p-6 sm:p-8 rounded-2xl space-y-6">
            {errorMessage && (
              <div className="p-3 bg-red-950/60 border border-red-500/70 rounded-lg text-red-200 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            {step === 'details' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (validateDetails()) setStep('payment');
                }}
                className="space-y-6 text-xs font-mono"
              >
                {savedAddresses.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-zinc-400 uppercase font-bold">Saved Addresses:</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setSelectedAddressId(addr.id);
                            setCustomer((p) => ({
                              ...p,
                              fullName: addr.fullName || p.fullName,
                              address: addr.line1,
                              apartment: addr.line2 || '',
                              city: addr.city,
                              state: addr.state,
                              pincode: addr.pincode,
                            }));
                          }}
                          className={`p-3 rounded-xl border text-left ${
                            selectedAddressId === addr.id
                              ? 'border-[#C4151C] bg-[#161014]'
                              : 'border-white/10 bg-[#0B0B0F] text-zinc-400'
                          }`}
                        >
                          <div className="font-bold text-white uppercase">{addr.fullName}</div>
                          <div className="truncate">{addr.line1}, {addr.city}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-400 mb-1">FULL NAME *</label>
                    <input
                      type="text"
                      required
                      value={customer.fullName}
                      onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                      className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white"
                    />
                    {formErrors.fullName && <p className="text-rose-400 mt-1">{formErrors.fullName}</p>}
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">EMAIL *</label>
                    <input
                      type="email"
                      required
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white"
                    />
                    {formErrors.email && <p className="text-rose-400 mt-1">{formErrors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">PHONE *</label>
                    <input
                      type="tel"
                      required
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white"
                    />
                    {formErrors.phone && <p className="text-rose-400 mt-1">{formErrors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">PINCODE *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={customer.pincode}
                      onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })}
                      className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white"
                    />
                    {formErrors.pincode && <p className="text-rose-400 mt-1">{formErrors.pincode}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-zinc-400 mb-1">STREET ADDRESS *</label>
                    <input
                      type="text"
                      required
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">CITY *</label>
                    <input
                      type="text"
                      required
                      value={customer.city}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                      className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">STATE *</label>
                    <input
                      type="text"
                      required
                      value={customer.state}
                      onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                      className="w-full bg-[#121216] border border-white/15 rounded-lg p-3 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShippingMethod('standard')}
                    className={`p-3.5 rounded-xl border text-left flex justify-between items-center ${
                      shippingMethod === 'standard' ? 'border-white bg-[#141418]' : 'border-white/10 text-zinc-400'
                    }`}
                  >
                    <span className="flex items-center gap-2"><Truck className="w-4 h-4 text-[#E11D26]" /> Standard Express</span>
                    <span className="text-emerald-400 font-bold">FREE</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShippingMethod('express')}
                    className={`p-3.5 rounded-xl border text-left flex justify-between items-center ${
                      shippingMethod === 'express' ? 'border-white bg-[#141418]' : 'border-white/10 text-zinc-400'
                    }`}
                  >
                    <span className="flex items-center gap-2"><Truck className="w-4 h-4 text-amber-400" /> Priority Air</span>
                    <span className="text-white font-bold">₹199</span>
                  </button>
                </div>

                <button
                  type="submit"
                  className="btn-sheen w-full py-4 bg-[#C4151C] hover:bg-[#E11D26] text-white font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="space-y-6 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="inline-flex items-center gap-2 text-zinc-400 hover:text-white"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Edit Shipping Details</span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'razorpay', title: 'Razorpay Secure', sub: 'Cards, UPI, NetBanking', icon: <CreditCard className="w-5 h-5 text-[#E11D26]" /> },
                    { id: 'upi', title: 'Instant UPI / QR', sub: 'GPay, PhonePe, Paytm', icon: <QrCode className="w-5 h-5 text-white" /> },
                    { id: 'cod', title: 'Cash on Delivery', sub: 'Pay at doorstep', icon: <Banknote className="w-5 h-5 text-emerald-400" /> },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id as PaymentMethod)}
                      className={`p-4 rounded-xl border text-left space-y-2 ${
                        paymentMethod === pm.id ? 'border-white bg-[#16161B]' : 'border-white/10 text-zinc-400'
                      }`}
                    >
                      {pm.icon}
                      <div className="font-bold text-white">{pm.title}</div>
                      <div className="text-[10px] text-zinc-500">{pm.sub}</div>
                    </button>
                  ))}
                </div>

                {paymentMethod === 'upi' && (
                  <div className="p-4 bg-[#0B0B0F] border border-white/15 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-zinc-500">UPI HANDLE</div>
                      <strong className="text-white text-sm">soulvastra@upi</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText('soulvastra@upi');
                        setCopiedUpi(true);
                        setTimeout(() => setCopiedUpi(false), 2000);
                      }}
                      className="px-3 py-1.5 bg-[#18181E] rounded border border-white/15 inline-flex items-center gap-1.5 text-zinc-200"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handlePlaceOrder}
                  className="btn-sheen w-full py-4 bg-[#C4151C] hover:bg-[#E11D26] text-white font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isProcessing ? 'VERIFYING ORDER...' : `CONFIRM & PAY • ₹${total.toLocaleString('en-IN')}`}</span>
                </button>
              </div>
            )}
          </div>

          {/* Right Order Summary Sidebar */}
          <div className="lg:col-span-4 studio-card p-6 rounded-2xl h-fit space-y-4 text-xs font-mono">
            <h2 className="font-editorial text-lg font-bold uppercase text-white pb-3 border-b border-white/10">
              In Your Bag ({items.reduce((s, it) => s + it.quantity, 0)})
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((it) => (
                <div key={it.id} className="flex justify-between gap-2 text-zinc-300">
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{it.title}</div>
                    <div className="text-[10px] text-zinc-500">{it.size} / {it.color} &times; {it.quantity}</div>
                  </div>
                  <div className="font-bold text-white shrink-0">₹{((it.price || it.product.price) * it.quantity).toLocaleString('en-IN')}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-3 space-y-1.5">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {appliedDiscount && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>{appliedDiscount.code} (-{appliedDiscount.percent}%)</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-base pt-2 border-t border-white/10">
                <span>TOTAL</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
};
