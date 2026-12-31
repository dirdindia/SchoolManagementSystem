import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, PhoneCall, ShieldCheck
} from 'lucide-react';
import { fetchPublicSchoolBrand, loginExamPortal } from '../services/examPortalApi';

export function LoginPage({ onLoginSuccess }) {
  const [schoolBrand, setSchoolBrand] = useState({
    name: 'School ERP Portal',
    board: 'CBSE',
    affiliationNo: '',
    logoUrl: '/school-logo.svg'
  });
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPublicSchoolBrand()
      .then((data) => {
        if (data) setSchoolBrand(data);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your Email, Mobile No., or Employee Code and Password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await loginExamPortal({ identifier: identifier.trim(), password });
      if (res.token && res.user) {
        onLoginSuccess({ token: res.token, user: res.user });
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F5F0] studio-dot-grid flex items-center justify-center p-4 sm:p-6 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-4xl bg-white rounded-[32px] border border-stone-200/90 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Branding Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-teal-400/15 blur-2xl pointer-events-none" />

          <div className="space-y-5 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src={schoolBrand.logoUrl || '/school-logo.svg'}
                  alt={schoolBrand.name || 'School ERP'}
                  className="w-full h-full object-contain brightness-110"
                />
              </div>
              <div>
                <div className="font-display font-extrabold text-base tracking-tight">
                  {schoolBrand.name || 'School ERP Portal'}
                </div>
                <div className="text-[11px] text-teal-200/90 font-medium">
                  {schoolBrand.board || 'CBSE'}
                  {schoolBrand.affiliationNo ? ` ${schoolBrand.affiliationNo}` : ''} &bull; Powered by DIRD
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-400/15 border border-teal-400/30 text-[11px] font-bold text-teal-200">
                <ShieldCheck className="w-3.5 h-3.5" /> Controller of Examinations
              </span>
              <h1 className="text-2xl font-display font-extrabold tracking-tight leading-snug">
                Examination &amp; Results Command Desk
              </h1>
              <p className="text-xs text-stone-300 leading-relaxed">
                Configure exam terms, publish datesheets, release Fee-NOC Hall Tickets, lock teacher
                gradebook windows, moderate marks, and publish official NEP Report Cards.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs relative z-10">
            <div className="p-3.5 rounded-2xl bg-white/8 border border-white/10 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 block">
                Authorized Exam Roles
              </span>
              <div className="flex items-center justify-between text-stone-200">
                <span>Sign In With</span>
                <strong className="text-white">Email / Mobile / EMP ID</strong>
              </div>
              <div className="flex items-center justify-between text-stone-300">
                <span>Access Scope</span>
                <span>Exam Controller, Principal, Admin</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Exam Cell Sign In
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                Exam Controller Desk
              </span>
            </div>
            <h2 className="text-2xl font-display font-extrabold text-stone-900">Welcome back</h2>
            <p className="text-xs text-stone-500">
              Sign in with your Exam Controller, Principal, Coordinator, or Admin account.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">
                Email, Mobile No., or Employee Code *
              </label>
              <div className="relative">
                {identifier.includes('@') ? (
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                ) : (
                  <PhoneCall className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                )}
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="exam@gmail.com or admin@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition-all"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 p-0.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0F2A26] to-[#163B36] hover:opacity-95 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-teal-950/15 disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading ? 'Signing In...' : 'Sign In to Exam Panel'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
