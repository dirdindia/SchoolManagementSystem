import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, Sparkles, KeyRound } from 'lucide-react';
import { loginAdmin } from '../services/authApi';
import { fetchSchoolProfile } from '../services/schoolProfileApi';
import { useAlertConfirm } from '../context/AlertConfirmContext';

export function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const { showAlert } = useAlertConfirm();

  const [schoolBrand, setSchoolBrand] = useState({ name: 'School ERP Portal', board: 'CBSE', affiliationNo: '', logoUrl: '/school-logo.svg' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchSchoolProfile()
      .then((data) => {
        if (data) setSchoolBrand(data);
      })
      .catch(() => {});
  }, []);

  const handleQuickFill = () => {
    setEmail('admin@gmail.com');
    setPassword('admin@123');
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const session = await loginAdmin({ email, password });
      onLoginSuccess(session);
      showAlert({
        title: `Welcome, ${session.user.name}`,
        message: `Signed in with role "${session.user.role === 'super_admin' ? 'Super Admin' : session.user.role}".`,
        type: 'success'
      });
      const dest = ['super_admin', 'admin', 'hr', 'principal'].includes(session.user.role) ? '/' : '/my-profile';
      navigate(dest, { replace: true });
    } catch (err) {
      const msg = err.message === 'Failed to fetch'
        ? 'Backend server (:5000) unreachable. Start backend first.'
        : err.message;
      setFormError(msg);
      showAlert(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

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
                <img src={schoolBrand.logoUrl || '/school-logo.svg'} alt={schoolBrand.name || 'School ERP'} className="w-full h-full object-contain brightness-110" />
              </div>
              <div>
                <div className="font-display font-extrabold text-base tracking-tight">{schoolBrand.name || 'School ERP Portal'}</div>
                <div className="text-[11px] text-teal-200/90 font-medium">
                  {schoolBrand.board || 'CBSE'}{schoolBrand.affiliationNo ? ` ${schoolBrand.affiliationNo}` : ''} • Powered by DIRD
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-400/15 border border-teal-400/30 text-[11px] font-bold text-teal-200">
                <ShieldCheck className="w-3.5 h-3.5" /> Protected Command Access
              </span>
              <h1 className="text-2xl font-display font-extrabold tracking-tight leading-snug">
                School Admin & Governance Portal
              </h1>
              <p className="text-xs text-stone-300 leading-relaxed">
                Sign in to manage admissions, fee defaulters, staff payroll payouts, RBAC permissions, and live telemetry across all school panels.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs relative z-10">
            <div className="p-3.5 rounded-2xl bg-white/8 border border-white/10 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 block">
                Default Role Architecture
              </span>
              <div className="flex items-center justify-between text-stone-200">
                <span>Primary Access Role</span>
                <strong className="text-white">Super Admin (`super_admin`)</strong>
              </div>
              <div className="flex items-center justify-between text-stone-300">
                <span>Validation & Security</span>
                <span>Joi + JWT + Helmet</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Admin Sign In
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                Default Role: Super Admin
              </span>
            </div>
            <h2 className="text-2xl font-display font-extrabold text-stone-900">Welcome back</h2>
            <p className="text-xs text-stone-500">Enter your institutional credentials to unlock the Admin Studio.</p>
          </div>

          {/* Quick-Fill Helper Chip for Default Super Admin */}
          <button
            type="button"
            onClick={handleQuickFill}
            className="w-full p-3 rounded-2xl bg-[#F6F5F0] hover:bg-teal-50/70 border border-stone-200/90 hover:border-teal-300 flex items-center justify-between gap-3 text-left transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white border border-stone-200 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-orange-600" />
              </div>
              <div className="min-w-0 text-xs">
                <strong className="text-stone-900 block">Quick Fill Default Super Admin</strong>
                <span className="text-[11px] text-stone-500 truncate block">admin@gmail.com • admin@123</span>
              </div>
            </div>
            <span className="text-[11px] font-bold text-teal-700 group-hover:underline shrink-0">Use &rarr;</span>
          </button>

          {formError && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition-all"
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
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 p-0.5 text-stone-400 hover:text-stone-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] disabled:opacity-60 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-teal-950/15 transition-all"
            >
              <span>{submitting ? 'Verifying Credentials...' : 'Sign In as Super Admin'}</span>
              <ArrowRight className="w-4 h-4 text-teal-300" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
