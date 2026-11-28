import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  Package, 
  Clock, 
  LogOut, 
  CheckCircle2, 
  Truck, 
  ExternalLink,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Printer,
  Search,
  Sparkles
} from 'lucide-react';
import { CustomerUser, Order, AddressItem } from '../types';
import { api, getCustomerAuthToken } from '../services/api';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: CustomerUser | null;
  onLogin: (user: CustomerUser) => void;
  onLogout: () => void;
  orders: Order[];
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onLogout,
  orders: localOrders
}) => {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile' | 'track'>('orders');

  // OTP Auth States
  const [otpStep, setOtpStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(0);

  // Profile Form States
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Addresses State
  const [addresses, setAddresses] = useState<AddressItem[]>(currentUser?.addresses || []);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    line1: '',
    line2: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
    isDefault: false
  });

  // Tracking Lookup State
  const [trackQuery, setTrackQuery] = useState('');
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  // Synced Orders from backend
  const [serverOrders, setServerOrders] = useState<Order[]>(localOrders);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Sync profile details and fetch fresh customer data
  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name || '');
      setProfilePhone(currentUser.phone || '');
      if (getCustomerAuthToken()) {
        api.getCustomerProfile()
          .then(data => {
            if (data.addresses) setAddresses(data.addresses);
            if (data.orders) setServerOrders(data.orders);
          })
          .catch(() => {});
      }
    }
  }, [currentUser, isOpen]);

  // Resend Countdown Timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  if (!isOpen) return null;

  // Handle Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthMessage(null);

    if (!email.trim() || !email.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await api.sendOtp(email.trim());
      setAuthMessage(res.message);
      setOtpStep('code');
      setCountdown(45);
    } catch (err: any) {
      setAuthError(err.message || 'Unable to send verification code. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setAuthError('Please enter the 6-digit verification code.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await api.verifyOtp(email.trim(), otpCode.trim());
      onLogin({
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        phone: res.user.phone,
        addresses: res.user.addresses || [],
        orders: serverOrders
      });
      setOtpStep('email');
      setOtpCode('');
      setEmail('');
    } catch (err: any) {
      setAuthError(err.message || 'Invalid or expired verification code.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Save Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(false);

    try {
      const updated = await api.updateCustomerProfile({
        name: profileName,
        phone: profilePhone
      });
      if (currentUser) {
        onLogin({
          ...currentUser,
          name: updated.name,
          phone: updated.phone
        });
      }
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  // Handle Add Address
  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.line1 || !newAddress.city || !newAddress.pincode) return;

    try {
      const added = await api.addAddress(newAddress);
      setAddresses(prev => [added, ...prev]);
      setIsAddingAddress(false);
      setNewAddress({
        fullName: '',
        line1: '',
        line2: '',
        city: '',
        state: 'Maharashtra',
        pincode: '',
        isDefault: false
      });
    } catch (err: any) {
      alert(err.message || 'Failed to add address.');
    }
  };

  // Handle Delete Address
  const handleDeleteAddress = async (id: string) => {
    try {
      await api.deleteAddress(id);
      setAddresses(prev => prev.filter(a => a.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete address.');
    }
  };

  // Handle Track Order Search
  const handleTrackSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;

    setTrackingLoading(true);
    setTrackingError(null);
    setTrackingResult(null);

    try {
      const result = await api.trackOrder(trackQuery.trim());
      setTrackingResult(result);
    } catch (err: any) {
      setTrackingError(err.message || 'Order tracking not found.');
    } finally {
      setTrackingLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-[#0A0A0A] border border-[#222222] rounded-2xl shadow-2xl overflow-hidden my-auto">
        
        {/* HEADER BAR */}
        <div className="px-6 py-5 border-b border-[#1C1C1C] flex items-center justify-between bg-[#0E0E0E]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#181818] border border-[#2E2E2E] flex items-center justify-center text-[#C4151C]">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-editorial text-base sm:text-lg font-bold tracking-wider uppercase text-white flex items-center gap-2">
                <span>THE SOUL VASTRA</span>
                <span className="text-[#C4151C] text-xs font-mono font-bold tracking-normal px-2 py-0.5 bg-[#C4151C]/10 border border-[#C4151C]/30 rounded-full">
                  VAULT
                </span>
              </h2>
              <span className="text-[10px] font-mono text-[#777777] uppercase tracking-widest block">
                {currentUser ? `AUTHENTICATED: ${currentUser.email}` : 'PASSWORDLESS CUSTOMER ACCESS'}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* LOGGED IN CUSTOMER DASHBOARD */}
        {currentUser ? (
          <div>
            {/* Navigation Tabs */}
            <div className="flex border-b border-[#1C1C1C] px-6 bg-[#0E0E0E] text-xs font-mono overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('orders')}
                className={`py-3.5 px-4 uppercase tracking-wider relative transition-colors whitespace-nowrap flex items-center gap-2 ${
                  activeTab === 'orders' ? 'text-white font-bold' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Package className="w-4 h-4 text-[#C4151C]" />
                <span>Orders ({serverOrders.length})</span>
                {activeTab === 'orders' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C4151C]" />}
              </button>

              <button
                onClick={() => setActiveTab('addresses')}
                className={`py-3.5 px-4 uppercase tracking-wider relative transition-colors whitespace-nowrap flex items-center gap-2 ${
                  activeTab === 'addresses' ? 'text-white font-bold' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <MapPin className="w-4 h-4 text-amber-500" />
                <span>Address Book ({addresses.length})</span>
                {activeTab === 'addresses' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C4151C]" />}
              </button>

              <button
                onClick={() => setActiveTab('track')}
                className={`py-3.5 px-4 uppercase tracking-wider relative transition-colors whitespace-nowrap flex items-center gap-2 ${
                  activeTab === 'track' ? 'text-white font-bold' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Truck className="w-4 h-4 text-emerald-400" />
                <span>Live Tracker</span>
                {activeTab === 'track' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C4151C]" />}
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`py-3.5 px-4 uppercase tracking-wider relative transition-colors whitespace-nowrap flex items-center gap-2 ${
                  activeTab === 'profile' ? 'text-white font-bold' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <User className="w-4 h-4 text-purple-400" />
                <span>Profile</span>
                {activeTab === 'profile' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C4151C]" />}
              </button>

              <div className="ml-auto flex items-center">
                <button
                  onClick={onLogout}
                  className="py-1 px-3 text-[11px] font-mono text-red-400 hover:text-white bg-red-950/30 hover:bg-red-900/50 border border-red-800/40 rounded transition-all flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>SIGN OUT</span>
                </button>
              </div>
            </div>

            {/* TAB CONTENT */}
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              
              {/* TAB 1: ORDERS */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  {serverOrders.length === 0 ? (
                    <div className="text-center py-14 border border-dashed border-[#222] rounded-xl bg-[#0D0D0D]">
                      <Package className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                      <h4 className="font-editorial text-base font-bold uppercase text-white">No Orders Placed Yet</h4>
                      <p className="text-xs font-mono text-gray-400 mt-1 max-w-sm mx-auto">
                        Explore our 280–420 GSM custom loopback streetwear collection on the rail.
                      </p>
                    </div>
                  ) : (
                    serverOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="bg-[#121212] border border-[#202020] rounded-xl p-5 text-xs font-mono space-y-4 hover:border-[#333] transition-colors"
                      >
                        {/* Order Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C1C1C] pb-3">
                          <div>
                            <span className="text-gray-500 text-[10px] block">ORDER NUMBER</span>
                            <span className="text-white font-bold text-sm tracking-wider">{ord.orderNumber}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-gray-500 text-[10px]">
                              {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>

                            <span className={`px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-full border ${
                              ord.orderStatus === 'delivered'
                                ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
                                : ord.orderStatus === 'shipped'
                                ? 'bg-blue-950/40 text-blue-400 border-blue-800/40'
                                : 'bg-amber-950/40 text-amber-400 border-amber-800/40'
                            }`}>
                              ● {ord.orderStatus}
                            </span>
                          </div>
                        </div>

                        {/* Order Articles */}
                        <div className="space-y-2.5">
                          {ord.items.map((it, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-3 text-gray-300">
                              <div className="flex items-center gap-3">
                                {it.thumbnail ? (
                                  <img src={it.thumbnail} alt={it.title} className="w-10 h-10 object-contain rounded bg-[#080808] border border-[#222]" />
                                ) : (
                                  <div className="w-10 h-10 rounded bg-[#181818] border border-[#282828] flex items-center justify-center text-gray-600">
                                    <Package className="w-4 h-4" />
                                  </div>
                                )}
                                <div>
                                  <div className="font-bold text-white uppercase text-[11px]">{it.title || it.product?.name}</div>
                                  <div className="text-[10px] text-gray-500">Size: {it.size} • Color: {it.color} • Qty: {it.quantity}</div>
                                </div>
                              </div>
                              <div className="font-bold text-white">
                                ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Order Footer & Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1C1C1C]">
                          <div className="text-gray-400 text-[11px]">
                            <span>Tracking: </span>
                            <span className="text-white font-bold">{ord.trackingNumber || 'Queued for pickup'}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-white">
                              Total: ₹{ord.total.toLocaleString('en-IN')}
                            </span>

                            <button
                              onClick={() => window.print()}
                              className="px-2.5 py-1 text-[10px] uppercase font-mono text-gray-300 hover:text-white bg-[#1A1A1A] border border-[#333] rounded flex items-center gap-1.5"
                            >
                              <Printer className="w-3 h-3" />
                              <span>Invoice</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 2: SAVED ADDRESSES */}
              {activeTab === 'addresses' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-gray-400 uppercase">
                      Your Delivery Addresses ({addresses.length})
                    </span>
                    {!isAddingAddress && (
                      <button
                        onClick={() => setIsAddingAddress(true)}
                        className="px-3 py-1.5 text-xs font-mono uppercase bg-[#C4151C] hover:bg-[#D91B22] text-white rounded font-bold flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Address</span>
                      </button>
                    )}
                  </div>

                  {/* Add New Address Form */}
                  {isAddingAddress && (
                    <form onSubmit={handleAddAddress} className="p-4 bg-[#141414] border border-[#2D2D2D] rounded-xl space-y-3 text-xs font-mono">
                      <div className="font-bold text-white uppercase text-xs">New Delivery Address</div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-gray-400 mb-1">RECIPIENT NAME *</label>
                          <input
                            type="text"
                            required
                            value={newAddress.fullName}
                            onChange={e => setNewAddress({ ...newAddress, fullName: e.target.value })}
                            placeholder="Full Name"
                            className="w-full bg-[#0D0D0D] border border-[#2B2B2B] rounded p-2 text-white focus:outline-none focus:border-[#C4151C]"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-400 mb-1">PINCODE *</label>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={newAddress.pincode}
                            onChange={e => setNewAddress({ ...newAddress, pincode: e.target.value })}
                            placeholder="400001"
                            className="w-full bg-[#0D0D0D] border border-[#2B2B2B] rounded p-2 text-white focus:outline-none focus:border-[#C4151C]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-gray-400 mb-1">STREET ADDRESS *</label>
                          <input
                            type="text"
                            required
                            value={newAddress.line1}
                            onChange={e => setNewAddress({ ...newAddress, line1: e.target.value })}
                            placeholder="Flat / Building / Street"
                            className="w-full bg-[#0D0D0D] border border-[#2B2B2B] rounded p-2 text-white focus:outline-none focus:border-[#C4151C]"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-400 mb-1">CITY *</label>
                          <input
                            type="text"
                            required
                            value={newAddress.city}
                            onChange={e => setNewAddress({ ...newAddress, city: e.target.value })}
                            placeholder="City"
                            className="w-full bg-[#0D0D0D] border border-[#2B2B2B] rounded p-2 text-white focus:outline-none focus:border-[#C4151C]"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-400 mb-1">STATE *</label>
                          <input
                            type="text"
                            required
                            value={newAddress.state}
                            onChange={e => setNewAddress({ ...newAddress, state: e.target.value })}
                            placeholder="State"
                            className="w-full bg-[#0D0D0D] border border-[#2B2B2B] rounded p-2 text-white focus:outline-none focus:border-[#C4151C]"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsAddingAddress(false)}
                          className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 text-xs uppercase font-bold bg-[#C4151C] text-white rounded"
                        >
                          Save Address
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Saved Addresses List */}
                  {addresses.length === 0 && !isAddingAddress ? (
                    <div className="text-center py-10 border border-dashed border-[#222] rounded-xl text-xs font-mono text-gray-500">
                      No saved addresses. Your address will be automatically saved on checkout.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      {addresses.map(addr => (
                        <div key={addr.id} className="p-4 bg-[#121212] border border-[#222] rounded-xl flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-bold text-white uppercase">{addr.label || 'Shipping Address'}</span>
                              {addr.isDefault && (
                                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-1.5 py-0.5 rounded">
                                  DEFAULT
                                </span>
                              )}
                            </div>
                            <div className="text-gray-300 font-semibold">{addr.fullName}</div>
                            <div className="text-gray-400 mt-1">{addr.line1}</div>
                            {addr.line2 && <div className="text-gray-400">{addr.line2}</div>}
                            <div className="text-gray-400">{addr.city}, {addr.state} - {addr.pincode}</div>
                          </div>

                          <div className="pt-3 mt-3 border-t border-[#1C1C1C] flex justify-end">
                            <button
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="text-red-400 hover:text-red-300 text-[11px] flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: LIVE TRACKER */}
              {activeTab === 'track' && (
                <div className="space-y-5 text-xs font-mono">
                  <div>
                    <h4 className="font-editorial text-sm font-bold uppercase text-white mb-1">
                      Real-time Shipment Intelligence
                    </h4>
                    <p className="text-gray-400 text-[11px]">
                      Enter your unique TSV Order Number (e.g. TSV-173849) to view verified courier timeline events.
                    </p>
                  </div>

                  <form onSubmit={handleTrackSearch} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={trackQuery}
                      onChange={e => setTrackQuery(e.target.value)}
                      placeholder="e.g. TSV-102938"
                      className="flex-1 bg-[#121212] border border-[#2B2B2B] rounded-lg px-3 py-2.5 text-white uppercase placeholder-gray-600 focus:outline-none focus:border-[#C4151C]"
                    />
                    <button
                      type="submit"
                      disabled={trackingLoading}
                      className="px-5 py-2.5 bg-[#C4151C] hover:bg-[#D91B22] text-white font-bold rounded-lg uppercase tracking-wider flex items-center gap-2"
                    >
                      {trackingLoading ? (
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Search className="w-4 h-4" />
                          <span>Track</span>
                        </>
                      )}
                    </button>
                  </form>

                  {trackingError && (
                    <div className="p-3 bg-red-950/40 border border-red-800/40 rounded-lg text-red-300">
                      ⚠ {trackingError}
                    </div>
                  )}

                  {trackingResult && (
                    <div className="p-5 bg-[#121212] border border-[#252525] rounded-xl space-y-4">
                      <div className="flex items-center justify-between border-b border-[#202020] pb-3">
                        <div>
                          <span className="text-gray-500 text-[10px]">ORDER IDENTIFIER</span>
                          <div className="font-bold text-white text-base">{trackingResult.orderNumber}</div>
                        </div>
                        <span className="px-3 py-1 bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 rounded-full font-bold uppercase text-[10px]">
                          ● {trackingResult.status}
                        </span>
                      </div>

                      <div>
                        <span className="text-gray-500 text-[10px] block mb-2">TIMELINE EVENTS</span>
                        <div className="space-y-3">
                          {trackingResult.timeline.map((ev: any, i: number) => (
                            <div key={i} className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-[#C4151C] mt-1.5 flex-shrink-0" />
                              <div>
                                <div className="text-white font-bold uppercase">{ev.to_status}</div>
                                <div className="text-gray-400 text-[11px]">{ev.note}</div>
                                <div className="text-gray-600 text-[10px]">{new Date(ev.created_at).toLocaleString()}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: PROFILE */}
              {activeTab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs font-mono max-w-md">
                  <div>
                    <label className="block text-gray-400 mb-1">VERIFIED EMAIL (PRIMARY IDENTIFIER)</label>
                    <input
                      type="email"
                      disabled
                      value={currentUser.email}
                      className="w-full bg-[#121212] border border-[#222] rounded p-2.5 text-gray-400 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">FULL NAME</label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={e => setProfileName(e.target.value)}
                      className="w-full bg-[#141414] border border-[#2B2B2B] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">MOBILE NUMBER (DISPATCH ALERTS)</label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={e => setProfilePhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-[#141414] border border-[#2B2B2B] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>

                  {profileSuccess && (
                    <div className="p-2.5 bg-emerald-950/40 border border-emerald-800/40 rounded text-emerald-300">
                      ✓ Profile details updated successfully.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="px-6 py-2.5 bg-[#C4151C] hover:bg-[#D91B22] text-white font-bold rounded uppercase tracking-wider disabled:opacity-50"
                  >
                    {profileSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          // ==================================================================
          // PASSWORDLESS OTP LOGIN & REGISTER FLOW
          // ==================================================================
          <div className="p-8 sm:p-12 max-w-lg mx-auto">
            
            {/* STEP 1: ENTER EMAIL */}
            {otpStep === 'email' && (
              <form onSubmit={handleSendOtp} className="space-y-6 text-xs font-mono">
                <div className="text-center space-y-1.5">
                  <span className="text-[10px] font-mono tracking-widest text-[#C4151C] uppercase font-bold">
                    PASSWORDLESS CUSTOMER VAULT
                  </span>
                  <h3 className="font-editorial text-2xl font-bold uppercase text-white tracking-wide">
                    Instant Sign In
                  </h3>
                  <p className="text-gray-400 text-xs max-w-xs mx-auto leading-relaxed">
                    Enter your email to receive a secure, cryptographically hashed one-time login code. No passwords required.
                  </p>
                </div>

                {authError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/70 rounded text-red-200 text-center animate-pulse">
                    ⚠ {authError}
                  </div>
                )}

                <div>
                  <label className="block text-gray-400 mb-1.5">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g. arjun@thesoulvastra.com"
                    className="w-full bg-[#121212] border border-[#2B2B2B] rounded-lg p-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C] text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-4 bg-[#C4151C] hover:bg-[#D91B22] text-white font-bold rounded-lg uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {authLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>DISPATCHING CODE...</span>
                    </>
                  ) : (
                    <>
                      <span>SEND VERIFICATION CODE</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center text-[10px] text-gray-500 border-t border-[#1C1C1C] pt-4">
                  First time visiting? An account will be automatically created upon successful verification.
                </div>
              </form>
            )}

            {/* STEP 2: ENTER 6-DIGIT OTP */}
            {otpStep === 'code' && (
              <form onSubmit={handleVerifyOtp} className="space-y-6 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setOtpStep('email')}
                  className="inline-flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-[11px]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>CHANGE EMAIL ({email})</span>
                </button>

                <div className="text-center space-y-1.5">
                  <span className="text-[10px] font-mono tracking-widest text-[#C4151C] uppercase font-bold">
                    SECURITY CHALLENGE
                  </span>
                  <h3 className="font-editorial text-2xl font-bold uppercase text-white tracking-wide">
                    Enter Verification Code
                  </h3>
                  <p className="text-gray-400 text-xs max-w-xs mx-auto leading-relaxed">
                    We sent a 6-digit one-time code to <strong className="text-white">{email}</strong>.
                  </p>
                </div>

                {authMessage && (
                  <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded text-emerald-300 text-center">
                    ✓ {authMessage}
                  </div>
                )}

                {authError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/70 rounded text-red-200 text-center animate-pulse">
                    ⚠ {authError}
                  </div>
                )}

                <div>
                  <label className="block text-gray-400 mb-1.5 text-center">6-DIGIT ONE-TIME CODE</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    maxLength={6}
                    value={otpCode}
                    onChange={e => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="••••••"
                    className="w-full bg-[#121212] border border-[#2B2B2B] rounded-lg py-3 px-4 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C] text-2xl font-mono text-center tracking-[0.5em]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading || otpCode.length !== 6}
                  className="w-full py-4 bg-[#C4151C] hover:bg-[#D91B22] text-white font-bold rounded-lg uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {authLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>VERIFYING CODE...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>VERIFY &amp; ENTER VAULT</span>
                    </>
                  )}
                </button>

                {/* Resend Cooldown */}
                <div className="text-center pt-2">
                  {countdown > 0 ? (
                    <span className="text-gray-500 text-[11px]">
                      Resend code in <strong className="text-white">{countdown}s</strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="text-[#C4151C] hover:text-[#D91B22] text-[11px] font-bold underline"
                    >
                      Resend verification code
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
