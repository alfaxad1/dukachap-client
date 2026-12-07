import React, { useState, useEffect } from 'react';
import { UserCheck, X, Shield, Lock, KeyRound, AlertCircle, LogIn, Sparkles } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { UserSession } from '../types.ts';
import { apiClient } from '../lib/api.ts';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import { signInWithPopup } from 'firebase/auth';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, activeUser, setActiveUser, addNotification, refreshAllData } = useBusiness();

  const [staffList, setStaffList] = useState<any[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'pin' | 'password' | 'google'>('pin');

  // Email/Password login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isAuthModalOpen) {
      setError(null);
      setPin('');
      apiClient.getStaff().then((list) => {
        if (list && list.length > 0) {
          setStaffList(list);
          const current = list.find((s: any) => s.id === activeUser.id) || list[0];
          setSelectedStaff(current);
        }
      }).catch((err) => {
        console.warn('Could not fetch staff list:', err);
      });
    }
  }, [isAuthModalOpen, activeUser.id]);

  if (!isAuthModalOpen) return null;

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff || !pin) {
      setError('Please enter your 4-digit PIN');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.switchStaff(selectedStaff.id, pin);
      setActiveUser({
        id: res.user.id,
        name: res.user.name,
        role: res.user.role,
        pin: pin,
      });
      addNotification('success', `Staff switched to ${res.user.name} (${res.user.role}) - Verified by server`);
      setIsAuthModalOpen(false);
      setPin('');
      await refreshAllData();
    } catch (err: any) {
      setError(err.message || 'Invalid PIN. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.login(email, password);
      setActiveUser({
        id: res.user.id,
        name: res.user.name,
        role: res.user.role,
        pin: '',
      });
      addNotification('success', `Logged in as ${res.user.name} (${res.user.role})`);
      setIsAuthModalOpen(false);
      setEmail('');
      setPassword('');
      await refreshAllData();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const userCred = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await userCred.user.getIdToken();
      const res = await apiClient.loginWithGoogle(idToken);
      setActiveUser({
        id: res.user.id,
        name: res.user.name,
        role: res.user.role,
        pin: '',
      });
      addNotification('success', `Authenticated via Google as ${res.user.name} (${res.user.role})`);
      setIsAuthModalOpen(false);
      await refreshAllData();
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Server-Verified Auth</h3>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch between PIN and Email/Google */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => { setMode('pin'); setError(null); }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              mode === 'pin'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Staff PIN Switch
          </button>
          <button
            onClick={() => { setMode('password'); setError(null); }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              mode === 'password'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Owner Email / Google
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'pin' ? (
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Staff Member</label>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {staffList.map((s) => {
                  const isSelected = selectedStaff?.id === s.id;
                  const isCurrentlyActive = activeUser.id === s.id;
                  return (
                    <div
                      key={s.id}
                      onClick={() => { setSelectedStaff(s); setError(null); }}
                      className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 shadow-xs ring-1 ring-emerald-500'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">{s.name}</div>
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold tracking-wider uppercase">
                          Role: {s.role}
                        </div>
                      </div>
                      {isCurrentlyActive && (
                        <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                          Logged In
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>Enter 4-Digit Security PIN</span>
              </label>
              <input
                type="password"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full text-center tracking-widest text-lg font-mono py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 dark:text-white"
                autoFocus
              />
              <p className="text-[11px] text-slate-400 text-center">
                Demo PINs: Owner: <span className="font-mono font-bold">1234</span> | Manager: <span className="font-mono font-bold">2222</span> | Cashier: <span className="font-mono font-bold">0000</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
            >
              {loading ? 'Verifying with server...' : 'Verify PIN & Switch Staff'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handlePasswordLogin} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="wanjohi@dukachapchap.ke"
                  className="w-full text-xs py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'Logging in...' : 'Sign In with Password'}</span>
              </button>
            </form>

            <div className="relative flex py-1 items-center">
              <div className="grow border-t border-slate-200 dark:border-slate-700"></div>
              <span className="shrink mx-2 text-[10px] text-slate-400 uppercase">Or continue with</span>
              <div className="grow border-t border-slate-200 dark:border-slate-700"></div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </div>
        )}

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-[11px] text-slate-500 dark:text-slate-400 text-center border border-slate-200/50 dark:border-slate-700/50">
          Server-side role verification prevents cashiers from unauthorized access to owner settings and profit reports.
        </div>
      </div>
    </div>
  );
};
