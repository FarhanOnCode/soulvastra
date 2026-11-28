import React, { useState, useEffect } from 'react';
import { MapPin, Truck, CheckCircle2, AlertCircle, Clock, ShieldCheck } from 'lucide-react';
import { PincodeResult } from '../types';
import { api } from '../services/api';

interface PincodeCheckerProps {
  onPincodeVerified?: (result: PincodeResult) => void;
  className?: string;
  defaultPincode?: string;
}

export const PincodeChecker: React.FC<PincodeCheckerProps> = ({
  onPincodeVerified,
  className = '',
  defaultPincode = ''
}) => {
  const [pincode, setPincode] = useState<string>(() => {
    return defaultPincode || localStorage.getItem('tsv_last_pincode') || '';
  });
  const [result, setResult] = useState<PincodeResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultPincode && defaultPincode.length === 6) {
      handleCheck(defaultPincode);
    }
  }, [defaultPincode]);

  const handleCheck = async (pinToCheck?: string) => {
    const pin = (pinToCheck || pincode).trim();
    setError(null);

    if (!pin) {
      setError('Enter your 6-digit PIN code');
      return;
    }

    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      setError('Please enter a valid 6-digit Indian PIN code');
      return;
    }

    try {
      setLoading(true);
      const data: PincodeResult = await api.checkPincode(pin);
      setResult(data);
      localStorage.setItem('tsv_last_pincode', pin);
      if (onPincodeVerified) onPincodeVerified(data);
    } catch (err: any) {
      setError(err.message || 'Unable to check delivery for this pincode');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCheck();
    }
  };

  return (
    <div className={`p-4 bg-[#0A0A0A] border border-[#222222] rounded-lg ${className}`}>
      <div className="flex items-center gap-2 mb-2 text-xs font-mono uppercase tracking-wider text-gray-300">
        <MapPin className="w-3.5 h-3.5 text-[#C4151C]" />
        <span>Check Delivery &amp; COD Availability</span>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="Enter 6-Digit PIN code"
            value={pincode}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 6);
              setPincode(val);
              if (error) setError(null);
            }}
            onKeyDown={handleKeyDown}
            className="w-full bg-[#121212] border border-[#2E2E2E] focus:border-[#C4151C] px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 rounded outline-none transition-colors"
          />
          {result && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={loading || pincode.length !== 6}
          onClick={() => handleCheck()}
          className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#C4151C] disabled:bg-[#141414] disabled:text-gray-600 disabled:border-transparent text-white text-xs font-mono font-bold uppercase tracking-wider border border-[#333333] hover:border-[#C4151C] rounded transition-all"
        >
          {loading ? 'Checking...' : 'Check'}
        </button>
      </div>

      {error && (
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-mono text-rose-400">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-3.5 pt-3 border-t border-[#1C1C1C] space-y-2 text-xs font-mono">
          <div className="flex items-center justify-between text-gray-300">
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Serviceable Area: {result.state}
            </span>
            <span className="text-[10px] text-gray-500">{result.carrier}</span>
          </div>

          <div className="p-2.5 bg-[#121212] border border-[#1E1E1E] rounded flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C4151C]" />
              <div>
                <div className="text-[10px] text-gray-400 uppercase tracking-widest">Estimated Delivery</div>
                <div className="text-white font-bold">{result.deliveryDateRange}</div>
              </div>
            </div>
            <div className="text-right text-[10px]">
              <span className="px-2 py-0.5 bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 rounded uppercase font-bold">
                {result.isMetro ? 'Express Air' : 'Standard Air'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-400 pt-1">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>COD Eligible</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#C4151C]" />
              <span>Free above ₹1,999</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
