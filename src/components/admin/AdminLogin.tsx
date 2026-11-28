import React, { useState, useEffect } from 'react';
import { Lock, ArrowRight, ShieldCheck, AlertCircle, Eye, EyeOff, Sparkles, UserCheck } from 'lucide-react';
import { api, getAuthToken } from '../../services/api';

interface AdminLoginProps {
  onLoginSuccess: (user: any) => void;
  onNavigateHome: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onNavigateHome }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [alreadyLoggedIn, setAlreadyLoggedIn] = useState(false);

  // Check if session token already active
  useEffect(() => {
    if (getAuthToken()) {
      api.getMe()
        .then((user) => {
          setAlreadyLoggedIn(true);
        })
        .catch(() => {
          setAlreadyLoggedIn(false);
        });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await api.login(username.trim(), password);
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your username and password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[380px] bg-red-950/20 filter blur-[140px] pointer-events-none" />

      {/* Brand Monogram */}
      <div className="mb-8 flex flex-col items-center text-center z-10">
        <div className="w-12 h-12 flex items-center justify-center mb-3">
          <svg viewBox="0 0 40 40" className="w-12 h-12">
            <circle cx="20" cy="20" r="18" fill="#111111" stroke="#333333" strokeWidth="1" />
            <path d="M12 11 L20 31 L28 11" fill="none" stroke="#C4151C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="16" y1="18" x2="24" y2="18" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-bold tracking-[0.25em] uppercase text-white">
          THE SOUL <span className="text-[#C4151C]">V</span>ASTRA
        </h1>
        <span className="text-[10px] font-mono tracking-widest text-[#888888] uppercase mt-1">
          Store Owner Administration Portal
        </span>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md bg-[#0D0D0D] border border-[#262626] rounded-xl p-8 shadow-2xl z-10 relative">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#222]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#C4151C]" />
            <h2 className="font-editorial text-sm font-bold uppercase tracking-wider text-white">
              Administrator Login
            </h2>
          </div>

          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
            RBAC Protected
          </span>
        </div>

        {alreadyLoggedIn && (
          <div className="mb-5 p-3.5 bg-green-950/40 border border-green-800/60 rounded flex items-center justify-between text-xs font-mono text-green-300">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-green-400 flex-shrink-0" />
              <span>You have an active session!</span>
            </div>
            <button
              onClick={() => onLoginSuccess({ username: 'admin' })}
              className="text-[11px] underline font-bold hover:text-white"
            >
              Open Dashboard →
            </button>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3 bg-red-950/40 border border-red-800/50 rounded flex items-center gap-2.5 text-xs font-mono text-red-300">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div>
            <label className="block text-gray-400 mb-1.5 uppercase tracking-wider">
              ADMIN USERNAME
            </label>
            <input
              type="text"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C] transition-colors"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-gray-400 uppercase tracking-wider">
                MASTER PASSWORD
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-500 hover:text-white flex items-center gap-1 text-[10px]"
              >
                {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#C4151C] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 text-xs font-mono uppercase tracking-widest font-bold bg-[#C4151C] hover:bg-[#D91B22] text-white rounded flex items-center justify-center gap-2 transition-all shadow-xl disabled:opacity-50 mt-2"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>VERIFYING CREDENTIALS...</span>
              </>
            ) : (
              <>
                <span>ENTER DASHBOARD</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Security notice */}
        <div className="mt-6 pt-5 border-t border-[#1F1F1F] text-[11px] font-mono text-gray-500">
          <p className="flex items-center gap-1.5 text-gray-400">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C4151C] shrink-0" />
            <span>Authorized store administrators only. All sign-ins are audit-logged.</span>
          </p>
        </div>
      </div>

      {/* Back to public website link */}
      <button
        onClick={onNavigateHome}
        className="mt-6 text-xs font-mono text-gray-400 hover:text-white transition-colors underline z-10"
      >
        ← Return to THE SOUL VASTRA Public Store
      </button>
    </div>
  );
};
