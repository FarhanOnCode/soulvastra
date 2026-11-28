import React, { useState, useEffect } from 'react';
import { 
  X, 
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
  ExternalLink,
  PackageCheck,
  Check,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CartItem, Order, OrderCustomer, PaymentMethod, AppliedDiscount, AddressItem } from '../types';
import { api, getCustomerAuthToken } from '../services/api';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  appliedDiscount?: AppliedDiscount | null;
  onOrderCompleted: (order: Order) => void;
}

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  appliedDiscount,
  onOrderCompleted
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const [step, setStep] = useState<'details' | 'payment' | 'confirmation'>('details');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Saved Addresses for signed-in customer
  const [savedAddresses, setSavedAddresses] = useState<AddressItem[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');

  // Customer Form State
  const [customer, setCustomer] = useState<OrderCustomer>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    apartment: '',
    city: '',
    state: 'Maharashtra',
    pincode: ''
  });

  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Prefill signed in customer & addresses
  useEffect(() => {
    if (isOpen && getCustomerAuthToken()) {
      api.getCustomerProfile()
        .then(profile => {
          if (profile) {
            setCustomer(prev => ({
              ...prev,
              fullName: prev.fullName || profile.name || '',
              email: prev.email || profile.email || '',
              phone: prev.phone || profile.phone || ''
            }));
            if (profile.addresses && profile.addresses.length > 0) {
              setSavedAddresses(profile.addresses);
              const defaultAddr = profile.addresses.find((a: AddressItem) => a.isDefault) || profile.addresses[0];
              if (defaultAddr) {
                setSelectedAddressId(defaultAddr.id);
                setCustomer(prev => ({
                  ...prev,
                  fullName: defaultAddr.fullName || prev.fullName,
                  address: defaultAddr.line1,
                  apartment: defaultAddr.line2 || '',
                  city: defaultAddr.city,
                  state: defaultAddr.state,
                  pincode: defaultAddr.pincode
                }));
              }
            }
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  // Load Razorpay checkout script
  useEffect(() => {
    if (!window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  if (!isOpen) return null;

  // Subtotal & Shipping calculation
  const subtotal = items.reduce((sum, item) => sum + (item.price || item.product.price) * item.quantity, 0);
  const discountAmount = appliedDiscount ? Math.round((subtotal * appliedDiscount.percent) / 100) : 0;
  const freeShippingThreshold = 1999;
  const shipping = shippingMethod === 'express' ? 199 : (subtotal >= freeShippingThreshold ? 0 : 0);
  const total = subtotal - discountAmount + shipping;

  const handleSelectSavedAddress = (addr: AddressItem) => {
    setSelectedAddressId(addr.id);
    setCustomer(prev => ({
      ...prev,
      fullName: addr.fullName || prev.fullName,
      address: addr.line1,
      apartment: addr.line2 || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode
    }));
  };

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

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateDetails()) {
      setErrorMessage(null);
      setStep('payment');
    }
  };

  const triggerSuccessConfetti = () => {
    try {
      confetti({
        particleCount: 130,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#C4151C', '#FFFFFF', '#141414', '#D1D5DB', '#E52E2E']
      });
    } catch {}
  };

  // Place Order on Backend & Execute Payment
  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      // 1. Create Order Server-side (with strict price recalculation)
      const orderPayload: any = {
        items: items.map(it => ({
          id: it.id,
          product: it.product,
          productId: it.product?.id || it.id,
          title: it.product?.name || it.title,
          size: it.size,
          color: it.color,
          quantity: it.quantity,
          price: it.price || it.product.price,
          thumbnail: it.thumbnail
        })),
        customer,
        paymentMethod,
        shippingMethod,
        couponCode: appliedDiscount?.code
      };

      const newOrder = await api.createOrder(orderPayload);

      // 2. Process based on Payment Method
      if (paymentMethod === 'razorpay') {
        const razorpayConfig = await api.initiateRazorpayPayment(newOrder.id);

        if (razorpayConfig.keyId) {
          if (!window.Razorpay) throw new Error('Razorpay checkout could not load. Please try again.');

          const options = {
            key: razorpayConfig.keyId,
            amount: razorpayConfig.amount,
            currency: razorpayConfig.currency || 'INR',
            name: razorpayConfig.storeName || 'THE SOUL VASTRA',
            description: razorpayConfig.description,
            order_id: razorpayConfig.orderId,
            prefill: {
              name: customer.fullName,
              email: customer.email,
              contact: customer.phone
            },
            theme: {
              color: '#C4151C'
            },
            handler: async (response: any) => {
              try {
                await api.verifyRazorpayPayment({
                  orderId: newOrder.id,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature
                });
                newOrder.paymentStatus = 'paid';
                setCreatedOrder(newOrder);
                onOrderCompleted(newOrder);
                setStep('confirmation');
                triggerSuccessConfetti();
              } catch (verifyErr: any) {
                setErrorMessage(verifyErr.message || 'Payment signature verification failed.');
              }
            },
            modal: {
              ondismiss: () => {
                setIsProcessing(false);
              }
            }
          };

          const rzp = new window.Razorpay(options);
          rzp.open();
          setIsProcessing(false);
          return;
        }

        await api.verifyRazorpayPayment({
          orderId: newOrder.id,
          razorpayOrderId: razorpayConfig.orderId,
          razorpayPaymentId: `mock_pay_${Date.now()}`,
          razorpaySignature: 'simulated_signature_valid'
        });
        newOrder.paymentStatus = 'paid';
      }

      setCreatedOrder(newOrder);
      onOrderCompleted(newOrder);
      setIsProcessing(false);
      setStep('confirmation');
      triggerSuccessConfetti();

    } catch (err: any) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'Order creation failed. Please check your cart or connection.');
    }
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText('soulvastra@upi');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="fixed inset-0 -z-10" onClick={step === 'confirmation' ? onClose : undefined} />

      <div className="relative w-full max-w-3xl bg-[#0D0D0D] border border-[#262626] rounded-2xl shadow-2xl overflow-hidden my-auto">
        
        {/* HEADER BAR */}
        <div className="p-5 border-b border-[#222222] flex items-center justify-between bg-[#080808]">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-lg font-bold tracking-widest text-white">
              THE SOUL <span className="text-[#C4151C]">V</span>ASTRA
            </span>
            <span className="text-gray-600">•</span>
            <span className="text-xs font-mono text-[#A0A0A0] uppercase">
              {step === 'details' && 'Step 1: Shipping Destination'}
              {step === 'payment' && 'Step 2: Secure Payment'}
              {step === 'confirmation' && 'Order Confirmed'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-red-950/60 border border-red-500/70 rounded-lg text-red-200 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: SHIPPING & ADDRESS */}
        {step === 'details' && (
          <form onSubmit={handleProceedToPayment} className="p-6 sm:p-8 space-y-6">
            
            {/* Saved Addresses Pill Selector if available */}
            {savedAddresses.length > 0 && (
              <div>
                <span className="text-xs font-mono text-gray-400 uppercase block mb-2 font-bold">
                  Select from Saved Addresses:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
                  {savedAddresses.map(addr => (
                    <div
                      key={addr.id}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedAddressId === addr.id
                          ? 'border-[#C4151C] bg-[#161010] ring-1 ring-[#C4151C]'
                          : 'border-[#262626] bg-[#101010] text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      <div className="font-bold text-white uppercase flex items-center justify-between">
                        <span>{addr.fullName}</span>
                        {addr.isDefault && <span className="text-[9px] text-[#C4151C]">DEFAULT</span>}
                      </div>
                      <div className="text-[11px] text-gray-400 truncate">{addr.line1}</div>
                      <div className="text-[11px] text-gray-500">{addr.city}, {addr.pincode}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="font-editorial text-base sm:text-lg font-bold uppercase tracking-wider text-white mb-4">
                Customer &amp; Shipping Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <label className="block text-gray-400 mb-1">RECIPIENT FULL NAME *</label>
                  <input
                    type="text"
                    required
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                    placeholder="e.g. Arjun Sharma"
                    className="w-full bg-[#141414] border border-[#2D2D2D] rounded-lg p-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C]"
                  />
                  {formErrors.fullName && <p className="text-red-400 text-[10px] mt-1">{formErrors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">EMAIL ADDRESS (FOR RECEIPT) *</label>
                  <input
                    type="email"
                    required
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    placeholder="arjun@thesoulvastra.com"
                    className="w-full bg-[#141414] border border-[#2D2D2D] rounded-lg p-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C]"
                  />
                  {formErrors.email && <p className="text-red-400 text-[10px] mt-1">{formErrors.email}</p>}
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">PHONE NUMBER (FOR SMS DISPATCH) *</label>
                  <div className="flex">
                    <span className="bg-[#1C1C1C] border border-r-0 border-[#2D2D2D] text-gray-400 px-3 py-3 rounded-l-lg text-xs">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      placeholder="9876543210"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded-r-lg p-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>
                  {formErrors.phone && <p className="text-red-400 text-[10px] mt-1">{formErrors.phone}</p>}
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">6-DIGIT PINCODE *</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={customer.pincode}
                    onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })}
                    placeholder="400001"
                    className="w-full bg-[#141414] border border-[#2D2D2D] rounded-lg p-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C]"
                  />
                  {formErrors.pincode && <p className="text-red-400 text-[10px] mt-1">{formErrors.pincode}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-gray-400 mb-1">STREET ADDRESS (HOUSE / FLAT NO, BUILDING, ROAD) *</label>
                  <input
                    type="text"
                    required
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    placeholder="Flat 402, Skyline Heights, Linking Road, Bandra West"
                    className="w-full bg-[#141414] border border-[#2D2D2D] rounded-lg p-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C]"
                  />
                  {formErrors.address && <p className="text-red-400 text-[10px] mt-1">{formErrors.address}</p>}
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">CITY *</label>
                  <input
                    type="text"
                    required
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    placeholder="e.g. Mumbai"
                    className="w-full bg-[#141414] border border-[#2D2D2D] rounded-lg p-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C]"
                  />
                  {formErrors.city && <p className="text-red-400 text-[10px] mt-1">{formErrors.city}</p>}
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">STATE *</label>
                  <select
                    value={customer.state}
                    onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                    className="w-full bg-[#141414] border border-[#2D2D2D] rounded-lg p-3 text-white focus:outline-none focus:border-[#C4151C]"
                  >
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Delhi">Delhi NCR</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Other">Other State / UT</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Shipping Method */}
            <div className="border-t border-[#222] pt-4">
              <span className="block text-xs font-mono text-gray-400 uppercase mb-2 font-bold">SHIPPING TIER:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <label
                  onClick={() => setShippingMethod('standard')}
                  className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    shippingMethod === 'standard'
                      ? 'border-white bg-[#161616]'
                      : 'border-[#262626] bg-[#101010] text-gray-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="w-4 h-4 text-[#C4151C]" />
                    <div>
                      <div className="font-bold text-white">Standard Express Delivery</div>
                      <div className="text-[10px] text-gray-500">2–4 Business Days</div>
                    </div>
                  </div>
                  <span className="font-bold text-emerald-400">FREE</span>
                </label>

                <label
                  onClick={() => setShippingMethod('express')}
                  className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    shippingMethod === 'express'
                      ? 'border-white bg-[#161616]'
                      : 'border-[#262626] bg-[#101010] text-gray-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-bold text-white">Priority Air Dispatch</div>
                      <div className="text-[10px] text-gray-500">Next-Flight Courier</div>
                    </div>
                  </div>
                  <span className="font-bold text-white">₹199</span>
                </label>
              </div>
            </div>

            {/* Order Total Preview & Continue */}
            <div className="border-t border-[#222] pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
                  <span>Subtotal: ₹{subtotal.toLocaleString('en-IN')}</span>
                  {appliedDiscount && (
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-1.5 py-0.5 rounded text-[10px]">
                      {appliedDiscount.code} (-{appliedDiscount.percent}%): -₹{discountAmount.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span>• Shipping: {shipping === 0 ? <strong className="text-emerald-400">FREE</strong> : `₹${shipping}`}</span>
                </div>
                <div className="text-xl font-mono font-bold text-white">
                  TOTAL: ₹{total.toLocaleString('en-IN')}
                </div>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 text-xs font-mono uppercase tracking-widest font-bold bg-[#C4151C] hover:bg-[#D91B22] text-white rounded-lg flex items-center justify-center gap-2 shadow-xl transition-all"
              >
                <span>CONTINUE TO PAYMENT</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: PAYMENT METHOD SELECTION */}
        {step === 'payment' && (
          <div className="p-6 sm:p-8 space-y-6">
            <button
              onClick={() => setStep('details')}
              className="inline-flex items-center gap-2 text-xs font-mono text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>EDIT SHIPPING DETAILS</span>
            </button>

            <div>
              <h3 className="font-editorial text-base sm:text-lg font-bold uppercase tracking-wider text-white mb-4">
                Select Payment Method
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono mb-6">
                
                {/* Razorpay Gateway */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    paymentMethod === 'razorpay'
                      ? 'border-white bg-[#181818] ring-1 ring-white'
                      : 'border-[#262626] bg-[#111] text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <CreditCard className="w-6 h-6 text-[#C4151C] mb-2" />
                  <div>
                    <div className="font-bold text-white">Razorpay Secure</div>
                    <div className="text-[10px] text-gray-500">Cards, UPI, Netbanking</div>
                  </div>
                </button>

                {/* Instant UPI / QR */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-white bg-[#181818] ring-1 ring-white'
                      : 'border-[#262626] bg-[#111] text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <QrCode className="w-6 h-6 text-white mb-2" />
                  <div>
                    <div className="font-bold text-white">Instant UPI / QR</div>
                    <div className="text-[10px] text-gray-500">GPay, PhonePe, Paytm</div>
                  </div>
                </button>

                {/* Cash on Delivery */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-white bg-[#181818] ring-1 ring-white'
                      : 'border-[#262626] bg-[#111] text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <Banknote className="w-6 h-6 text-green-400 mb-2" />
                  <div>
                    <div className="font-bold text-white">Cash on Delivery</div>
                    <div className="text-[10px] text-gray-500">Pay at doorstep</div>
                  </div>
                </button>
              </div>

              {/* Payment Detail Display */}
              {paymentMethod === 'razorpay' && (
                <div className="p-4 bg-[#141414] border border-[#2D2D2D] rounded-xl text-xs font-mono space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>256-Bit Encrypted Payment Flow</span>
                  </div>
                  <p className="text-gray-400 text-[11px] leading-relaxed">
                    Razorpay handles PCI-DSS Level 1 compliant processing. Supports all major Indian bank cards, UPI apps, and NetBanking.
                  </p>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="p-4 bg-[#141414] border border-[#2D2D2D] rounded-xl text-xs font-mono space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 font-bold">INSTANT UPI TRANSFER:</span>
                    <span className="text-green-400 font-mono text-[11px]">Merchant: THE SOUL VASTRA</span>
                  </div>
                  
                  <div className="flex items-center justify-between bg-[#0A0A0A] p-3 rounded-lg border border-[#222]">
                    <div>
                      <span className="text-gray-500 text-[10px] block">UPI VPA HANDLE:</span>
                      <strong className="text-white text-sm">soulvastra@upi</strong>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="px-3 py-1.5 bg-[#202020] hover:bg-[#303030] border border-[#333] text-gray-300 rounded text-[11px] flex items-center gap-1.5"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <p className="text-gray-400 text-[11px]">
                    Transfer exactly <strong className="text-white">₹{total.toLocaleString('en-IN')}</strong> and click Confirm to record order.
                  </p>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="p-4 bg-[#141414] border border-[#2D2D2D] rounded-xl text-xs font-mono space-y-2 text-gray-300">
                  <div className="flex items-center gap-2 text-white font-bold">
                    <Banknote className="w-4 h-4 text-green-400" />
                    <span>Cash on Delivery Verification</span>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    Pay with cash or UPI QR directly to the courier upon delivery at {customer.address}, {customer.city} ({customer.pincode}).
                  </p>
                </div>
              )}
            </div>

            {/* Order Summary & Submit Button */}
            <div className="border-t border-[#222] pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
                  <span>Subtotal: ₹{subtotal.toLocaleString('en-IN')}</span>
                  {appliedDiscount && (
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-1.5 py-0.5 rounded text-[10px]">
                      {appliedDiscount.code} (-{appliedDiscount.percent}%): -₹{discountAmount.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span>• Shipping: {shipping === 0 ? <strong className="text-emerald-400">FREE</strong> : `₹${shipping}`}</span>
                </div>
                <div className="text-xl font-mono font-bold text-white">
                  TOTAL: ₹{total.toLocaleString('en-IN')}
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={isProcessing}
                className="w-full sm:w-auto px-8 py-4 text-xs font-mono uppercase tracking-widest font-bold bg-[#C4151C] hover:bg-[#D91B22] text-white rounded-lg flex items-center justify-center gap-2.5 shadow-2xl transition-all disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>VERIFYING &amp; GENERATING ORDER...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>CONFIRM &amp; PAY • ₹{total.toLocaleString('en-IN')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ORDER CONFIRMATION RECEIPT */}
        {step === 'confirmation' && createdOrder && (
          <div className="p-6 sm:p-10 space-y-6 text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-950/40 border border-emerald-700/60 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-mono tracking-widest text-[#C4151C] uppercase font-bold">
                ORDER SECURED &amp; DISPATCH QUEUED
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase text-white mt-1">
                Thank You, {createdOrder.customer.fullName}
              </h2>
              <p className="text-xs font-mono text-gray-400 mt-1 max-w-md mx-auto">
                A confirmation receipt with live tracking details has been logged for <strong className="text-white">{createdOrder.customer.email}</strong>.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 text-left text-xs font-mono max-w-xl mx-auto space-y-4">
              <div className="flex items-center justify-between border-b border-[#202020] pb-3">
                <div>
                  <span className="text-gray-500 text-[10px] block">ORDER NUMBER</span>
                  <span className="text-white font-bold text-sm tracking-wider">{createdOrder.orderNumber}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-500 text-[10px] block">TRACKING ID</span>
                  <span className="text-emerald-400 font-bold">{createdOrder.trackingNumber}</span>
                </div>
              </div>

              <div>
                <span className="text-gray-500 text-[10px] block mb-1">SHIPPING DESTINATION</span>
                <p className="text-gray-300">
                  {createdOrder.customer.address}, {createdOrder.customer.city}, {createdOrder.customer.state} - {createdOrder.customer.pincode}
                </p>
              </div>

              <div>
                <span className="text-gray-500 text-[10px] block mb-2">ARTICLES ORDERED</span>
                <div className="space-y-2">
                  {createdOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-center text-gray-300">
                      <span>
                        {it.title || it.product.name} ({it.size} / {it.color}) × {it.quantity}
                      </span>
                      <span className="font-bold text-white">
                        ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#202020] pt-3 space-y-1.5">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span>₹{createdOrder.subtotal.toLocaleString('en-IN')}</span>
                </div>
                {createdOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Coupon Discount</span>
                    <span>-₹{createdOrder.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-400">
                  <span>Shipping</span>
                  <span>{createdOrder.shipping === 0 ? <strong className="text-emerald-400">FREE</strong> : `₹${createdOrder.shipping}`}</span>
                </div>
                <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-[#1C1C1C]">
                  <span>TOTAL CHARGEABLE</span>
                  <span>₹{createdOrder.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-gray-300 hover:text-white bg-[#1A1A1A] border border-[#333] rounded-lg flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>PRINT RECEIPT</span>
              </button>

              <button
                onClick={onClose}
                className="px-8 py-2.5 text-xs font-mono uppercase tracking-widest font-bold bg-[#C4151C] hover:bg-[#D91B22] text-white rounded-lg shadow-xl"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
