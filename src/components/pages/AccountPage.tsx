import React, { useState, useEffect } from 'react';
import {
  User,
  Package,
  MapPin,
  Truck,
  LogOut,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Plus,
  Trash2,
  Printer,
  Search,
  Heart,
  Sparkles,
} from 'lucide-react';
import { CustomerUser, Order, AddressItem } from '../../types';
import { api, getCustomerAuthToken } from '../../services/api';
import { PageShell } from './PageShell';

export type AccountTab = 'orders' | 'addresses' | 'track' | 'profile';

interface AccountPageProps {
  activeTab: AccountTab;
  currentUser: CustomerUser | null;
  orders: Order[];
  wishlistCount: number;
  onNavigate: (path: string) => void;
  onLogin: (user: CustomerUser) => void;
  onLogout: () => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  activeTab,
  currentUser,
  orders: localOrders,
  wishlistCount,
  onNavigate,
  onLogin,
  onLogout,
}) => {
  const [otpStep, setOtpStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(0);

  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  const [addresses, setAddresses] = useState<AddressItem[]>(currentUser?.addresses || []);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    line1: '',
    line2: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
    isDefault: false,
  });

  const [trackQuery, setTrackQuery] = useState('');
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  const [serverOrders, setServerOrders] = useState<Order[]>(localOrders);

  useEffect(() => {
    setServerOrders(localOrders);
  }, [localOrders]);

  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name || '');
      setProfilePhone(currentUser.phone || '');
      if (getCustomerAuthToken()) {
        api
          .getCustomerProfile()
          .then((data) => {
            if (data.addresses) setAddresses(data.addresses);
            if (data.orders) setServerOrders(data.orders);
          })
          .catch(() => {});
      }
    }
  }, [currentUser]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((p) => p - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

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
        orders: serverOrders,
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

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(false);
    try {
      const updated = await api.updateCustomerProfile({ name: profileName, phone: profilePhone });
      if (currentUser) {
        onLogin({ ...currentUser, name: updated.name, phone: updated.phone });
      }
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.line1 || !newAddress.city || !newAddress.pincode) return;
    try {
      const added = await api.addAddress(newAddress);
      setAddresses((prev) => [added, ...prev]);
      setIsAddingAddress(false);
      setNewAddress({
        fullName: '',
        line1: '',
        line2: '',
        city: '',
        state: 'Maharashtra',
        pincode: '',
        isDefault: false,
      });
    } catch (err: any) {
      alert(err.message || 'Failed to add address.');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await api.deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete address.');
    }
  };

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

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const tabs: { id: AccountTab; path: string; label: string; icon: React.ReactNode }[] = [
    { id: 'orders', path: '/account/orders', label: `Orders (${serverOrders.length})`, icon: <Package className="w-4 h-4 text-[#E11D26]" /> },
    { id: 'addresses', path: '/account/addresses', label: `Address Book (${addresses.length})`, icon: <MapPin className="w-4 h-4 text-amber-400" /> },
    { id: 'track', path: '/account/track', label: 'Live Tracker', icon: <Truck className="w-4 h-4 text-emerald-400" /> },
    { id: 'profile', path: '/account/profile', label: 'Profile Settings', icon: <User className="w-4 h-4 text-purple-400" /> },
  ];

  return (
    <PageShell
      badge={currentUser ? 'MEMBER VAULT ACTIVE' : 'PASSWORDLESS CUSTOMER ACCESS'}
      title={currentUser ? `Welcome, ${currentUser.name || 'Collector'}` : 'Customer Vault Login'}
      subtitle={
        currentUser
          ? `Authenticated via ${currentUser.email}. Manage archive orders, shipping destinations, and live consignment status.`
          : 'Sign in using a one-time email verification code — zero passwords required.'
      }
      breadcrumbs={[{ label: 'Account Vault' }]}
      onNavigate={onNavigate}
      rightSlot={
        currentUser ? (
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2.5 text-xs font-mono font-bold uppercase text-red-400 hover:text-white bg-red-950/30 hover:bg-red-900/50 border border-red-800/40 rounded-lg inline-flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        ) : null
      }
    >
      {!currentUser ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 studio-card p-6 sm:p-10 rounded-2xl">
            {otpStep === 'email' ? (
              <form onSubmit={handleSendOtp} className="space-y-6 text-xs font-mono max-w-md mx-auto py-4">
                <div className="space-y-2">
                  <span className="text-[10px] tracking-widest text-[#E11D26] uppercase font-bold">
                    STEP 01 • INSTANT ACCESS
                  </span>
                  <h2 className="font-editorial text-2xl font-bold uppercase text-white">Enter Your Email</h2>
                  <p className="text-zinc-400 font-sans text-xs leading-relaxed">
                    We will dispatch a cryptographically signed 6-digit verification code to unlock your vault.
                  </p>
                </div>

                {authError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/70 rounded text-red-200">{authError}</div>
                )}

                <div>
                  <label className="block text-zinc-400 mb-1.5">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="arjun@thesoulvastra.com"
                    className="w-full bg-[#121216] border border-white/15 rounded-lg p-3.5 text-white placeholder-zinc-600 focus:outline-none focus:border-[#C4151C] text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="btn-sheen w-full py-4 bg-[#C4151C] hover:bg-[#E11D26] text-white font-bold rounded-lg uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>{authLoading ? 'DISPATCHING CODE...' : 'SEND VERIFICATION CODE'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-6 text-xs font-mono max-w-md mx-auto py-4">
                <button
                  type="button"
                  onClick={() => setOtpStep('email')}
                  className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>CHANGE EMAIL ({email})</span>
                </button>

                <div className="space-y-1.5">
                  <span className="text-[10px] tracking-widest text-[#E11D26] uppercase font-bold">STEP 02 • VERIFY OTP</span>
                  <h2 className="font-editorial text-2xl font-bold uppercase text-white">Enter 6-Digit Code</h2>
                </div>

                {authMessage && (
                  <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded text-emerald-300">{authMessage}</div>
                )}
                {authError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/70 rounded text-red-200">{authError}</div>
                )}

                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="••••••"
                  className="w-full bg-[#121216] border border-white/15 rounded-lg py-3 px-4 text-white placeholder-zinc-600 focus:outline-none focus:border-[#C4151C] text-2xl text-center tracking-[0.5em]"
                />

                <button
                  type="submit"
                  disabled={authLoading || otpCode.length !== 6}
                  className="btn-sheen w-full py-4 bg-[#C4151C] hover:bg-[#E11D26] text-white font-bold rounded-lg uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{authLoading ? 'VERIFYING...' : 'VERIFY & ENTER VAULT'}</span>
                </button>

                <div className="text-center">
                  {countdown > 0 ? (
                    <span className="text-zinc-500">Resend code in {countdown}s</span>
                  ) : (
                    <button type="button" onClick={handleSendOtp} className="text-[#E11D26] underline font-bold">
                      Resend verification code
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 studio-card p-6 sm:p-8 rounded-2xl space-y-5 text-xs font-mono">
            <div className="flex items-center gap-2 text-[#D4AF37] uppercase font-bold tracking-widest text-[10px]">
              <Sparkles className="w-4 h-4" />
              <span>VAULT PRIVILEGES</span>
            </div>
            <h2 className="font-editorial text-xl font-bold uppercase text-white">Member Utilities &amp; Fast Access</h2>
            <ul className="space-y-3 text-zinc-300 font-sans">
              <li>• Sync wishlist items &amp; saved shipping addresses across sessions.</li>
              <li>• View past archive invoices &amp; real-time Delhivery courier logs.</li>
              <li>• Instant checkout autofill for limited capsule drops.</li>
            </ul>
            <div className="pt-3 border-t border-white/10 space-y-2">
              <a
                href="/wishlist"
                onClick={(e) => handleLink(e, '/wishlist')}
                className="flex items-center justify-between p-3 rounded-lg bg-[#0B0B0F] hover:bg-white/5 border border-white/10 text-white"
              >
                <span className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[#E11D26]" />
                  <span>Saved Wishlist ({wishlistCount})</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="/track"
                onClick={(e) => handleLink(e, '/track')}
                className="flex items-center justify-between p-3 rounded-lg bg-[#0B0B0F] hover:bg-white/5 border border-white/10 text-emerald-400"
              >
                <span className="flex items-center gap-2">
                  <Truck className="w-4 h-4" />
                  <span>Guest Order Lookup (/track)</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-3 space-y-2 text-xs font-mono">
            <div className="studio-card p-3 rounded-2xl space-y-1">
              {tabs.map((tab) => (
                <a
                  key={tab.id}
                  href={tab.path}
                  onClick={(e) => handleLink(e, tab.path)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#C4151C]/15 border border-[#C4151C]/50 text-white font-bold'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </a>
              ))}
              <a
                href="/wishlist"
                onClick={(e) => handleLink(e, '/wishlist')}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors"
              >
                <Heart className="w-4 h-4 text-[#E11D26]" />
                <span>Saved Wishlist ({wishlistCount})</span>
              </a>
            </div>
          </div>

          {/* Active Tab Body */}
          <div className="lg:col-span-9 studio-card p-6 sm:p-8 rounded-2xl text-xs font-mono">
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="font-editorial text-xl font-bold uppercase text-white pb-3 border-b border-white/10">
                  Order History ({serverOrders.length})
                </h2>
                {serverOrders.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <Package className="w-10 h-10 text-zinc-600 mx-auto" />
                    <p className="text-zinc-400">No archive orders placed yet.</p>
                    <a
                      href="/collections/all"
                      onClick={(e) => handleLink(e, '/collections/all')}
                      className="inline-block px-5 py-2.5 bg-[#C4151C] text-white font-bold uppercase rounded-lg"
                    >
                      Explore Drop
                    </a>
                  </div>
                ) : (
                  serverOrders.map((ord) => (
                    <div key={ord.id} className="p-5 bg-[#0B0B0F] border border-white/10 rounded-xl space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                        <div>
                          <div className="text-[10px] text-zinc-500">ORDER NUMBER</div>
                          <div className="text-white font-bold text-sm">{ord.orderNumber}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 text-[10px] font-bold uppercase">
                          {ord.orderStatus}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {ord.items.map((it, i) => (
                          <div key={i} className="flex items-center justify-between text-zinc-300">
                            <span>
                              {it.title || it.product?.name} ({it.size} / {it.color}) &times; {it.quantity}
                            </span>
                            <span className="font-bold text-white">₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
                        <span className="font-bold text-white text-sm">Total: ₹{ord.total.toLocaleString('en-IN')}</span>
                        <div className="flex items-center gap-2">
                          <a
                            href={`/track/${ord.orderNumber}`}
                            onClick={(e) => handleLink(e, `/track/${ord.orderNumber}`)}
                            className="px-3 py-1.5 bg-[#C4151C] text-white rounded font-bold uppercase text-[10px]"
                          >
                            Track Consignment
                          </a>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-3 py-1.5 bg-[#141418] border border-white/15 text-zinc-300 rounded flex items-center gap-1 text-[10px]"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Print</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <h2 className="font-editorial text-xl font-bold uppercase text-white">
                    Saved Addresses ({addresses.length})
                  </h2>
                  {!isAddingAddress && (
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(true)}
                      className="px-3.5 py-2 bg-[#C4151C] text-white rounded font-bold uppercase flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Address</span>
                    </button>
                  )}
                </div>

                {isAddingAddress && (
                  <form onSubmit={handleAddAddress} className="p-4 bg-[#0B0B0F] border border-white/15 rounded-xl space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Recipient Full Name *"
                        value={newAddress.fullName}
                        onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                        className="bg-[#121216] border border-white/15 rounded p-2.5 text-white"
                      />
                      <input
                        type="text"
                        required
                        maxLength={6}
                        placeholder="PIN Code *"
                        value={newAddress.pincode}
                        onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                        className="bg-[#121216] border border-white/15 rounded p-2.5 text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Street Address *"
                        value={newAddress.line1}
                        onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                        className="sm:col-span-2 bg-[#121216] border border-white/15 rounded p-2.5 text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="City *"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        className="bg-[#121216] border border-white/15 rounded p-2.5 text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="State *"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        className="bg-[#121216] border border-white/15 rounded p-2.5 text-white"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setIsAddingAddress(false)} className="px-3 py-1.5 text-zinc-400">
                        Cancel
                      </button>
                      <button type="submit" className="px-4 py-1.5 bg-[#C4151C] text-white rounded font-bold uppercase">
                        Save Address
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div key={addr.id} className="p-4 bg-[#0B0B0F] border border-white/10 rounded-xl flex flex-col justify-between">
                      <div className="space-y-1 text-zinc-300">
                        <div className="font-bold text-white uppercase">{addr.fullName}</div>
                        <div className="text-zinc-400">{addr.line1}</div>
                        <div className="text-zinc-400">{addr.city}, {addr.state} - {addr.pincode}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-red-400 hover:text-red-300 flex items-center gap-1 mt-3 pt-3 border-t border-white/[0.06] self-end"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'track' && (
              <div className="space-y-5">
                <h2 className="font-editorial text-xl font-bold uppercase text-white pb-3 border-b border-white/10">
                  Live Consignment Lookup
                </h2>
                <form onSubmit={handleTrackSearch} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={trackQuery}
                    onChange={(e) => setTrackQuery(e.target.value)}
                    placeholder="e.g. TSV-102938"
                    className="flex-1 bg-[#121216] border border-white/15 rounded-lg px-4 py-3 text-white uppercase focus:outline-none focus:border-[#C4151C]"
                  />
                  <button
                    type="submit"
                    disabled={trackingLoading}
                    className="px-6 py-3 bg-[#C4151C] text-white font-bold uppercase rounded-lg flex items-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>{trackingLoading ? 'Tracking...' : 'Locate'}</span>
                  </button>
                </form>

                {trackingError && <div className="p-3 bg-red-950/40 border border-red-800/40 rounded text-red-300">{trackingError}</div>}

                {trackingResult && (
                  <div className="p-5 bg-[#0B0B0F] border border-white/15 rounded-xl space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="font-bold text-white text-base">{trackingResult.orderNumber}</span>
                      <span className="px-3 py-1 bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 rounded-full font-bold uppercase text-[10px]">
                        {trackingResult.status}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {trackingResult.timeline?.map((ev: any, idx: number) => (
                        <div key={idx} className="text-zinc-300">
                          <span className="font-bold text-white uppercase">{ev.to_status}</span> — {ev.note}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
                <h2 className="font-editorial text-xl font-bold uppercase text-white pb-3 border-b border-white/10">
                  Member Profile
                </h2>
                <div>
                  <label className="block text-zinc-400 mb-1">VERIFIED EMAIL</label>
                  <input type="email" disabled value={currentUser.email} className="w-full bg-[#0B0B0F] border border-white/10 rounded p-3 text-zinc-500" />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">FULL NAME</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-[#121216] border border-white/15 rounded p-3 text-white focus:outline-none focus:border-[#C4151C]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">PHONE NUMBER</label>
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#121216] border border-white/15 rounded p-3 text-white focus:outline-none focus:border-[#C4151C]"
                  />
                </div>
                {profileSuccess && <div className="p-2.5 bg-emerald-950/40 border border-emerald-800/40 rounded text-emerald-300">Profile saved.</div>}
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-6 py-3 bg-[#C4151C] hover:bg-[#E11D26] text-white font-bold uppercase rounded-lg"
                >
                  {profileSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
};
