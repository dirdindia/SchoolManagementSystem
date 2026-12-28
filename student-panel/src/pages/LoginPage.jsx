import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, PhoneCall, ShieldCheck, Sparkles, Users
} from 'lucide-react';
import { fetchPublicSchoolBrand, loginStudent } from '../services/studentPortalApi';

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
  const [siblingChoices, setSiblingChoices] = useState([]);

  useEffect(() => {
    fetchPublicSchoolBrand()
      .then((data) => {
        if (data) setSchoolBrand(data);
      })
      .catch(() => {});
  }, []);

  const handleQuickFill = () => {
    setIdentifier('9810101001');
    setPassword('student@123');
    setError('');
  };

  async function doLogin(selectedStudentId = '') {
    setError('');
    setLoading(true);
    try {
      const res = await loginStudent({
        identifier: identifier.trim(),
        password,
        studentId: selectedStudentId
      });

      if (res.requiresProfileSelect && res.profiles?.length) {
        setSiblingChoices(res.profiles);
        return;
      }

      if (res.token && res.student) {
        onLoginSuccess({ token: res.token, student: res.student });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your registered Mobile Number or Email and Password.');
      return;
    }
    doLogin('');
  }

  return (
    <div className="min-h-screen bg-[#F6F5F0] studio-dot-grid flex items-center justify-center p-4 sm:p-6 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-4xl bg-white rounded-[32px] border border-stone-200/90 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Branding Panel (Matching Super Admin Login) */}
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
                <ShieldCheck className="w-3.5 h-3.5" /> Protected Student Access
              </span>
              <h1 className="text-2xl font-display font-extrabold tracking-tight leading-snug">
                Student Learning &amp; Academic Desk
              </h1>
              <p className="text-xs text-stone-300 leading-relaxed">
                Sign in with your registered Mobile Number or Email ID to view weekly class timetable, fee passbook &amp; receipts, school notices, digital ID card, and leave status.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs relative z-10">
            <div className="p-3.5 rounded-2xl bg-white/8 border border-white/10 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 block">
                Student Portal Architecture
              </span>
              <div className="flex items-center justify-between text-stone-200">
                <span>Login Identifiers</span>
                <strong className="text-white">Mobile No. / Email</strong>
              </div>
              <div className="flex items-center justify-between text-stone-300">
                <span>Session Sync &amp; Security</span>
                <span>FY-Scoped + JWT</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Student Sign In
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                Role: Scholar (`student`)
              </span>
            </div>
            <h2 className="text-2xl font-display font-extrabold text-stone-900">Welcome back</h2>
            <p className="text-xs text-stone-500">
              Enter your registered Mobile Number or Email ID to open your Student Desk.
            </p>
          </div>

          {!siblingChoices.length && (
            <button
              type="button"
              onClick={handleQuickFill}
              className="w-full p-3 rounded-2xl bg-[#F6F5F0] hover:bg-teal-50/70 border border-stone-200/90 hover:border-teal-300 flex items-center justify-between gap-3 text-left transition-colors group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-white border border-stone-200 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-orange-600" />
                </div>
                <div className="min-w-0 text-xs">
                  <strong className="text-stone-900 block">Quick Fill Student Demo Login</strong>
                  <span className="text-[11px] text-stone-500 truncate block">
                    Mobile: 9810101001 &bull; Default Password: student@123
                  </span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-teal-700 group-hover:underline shrink-0">
                Use &rarr;
              </span>
            </button>
          )}

          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {siblingChoices.length > 0 ? (
            <div className="space-y-3">
              <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-teal-700" />
                Multiple student profiles share this mobile number. Select your profile:
              </div>
              <div className="space-y-2">
                {siblingChoices.map((prof) => (
                  <button
                    key={prof._id}
                    type="button"
                    disabled={loading}
                    onClick={() => doLogin(prof._id)}
                    className="w-full p-3.5 rounded-2xl border border-stone-200 hover:border-teal-500 hover:bg-teal-50/50 text-left flex items-center justify-between transition-all cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-bold text-stone-900">{prof.name}</div>
                      <div className="text-xs text-stone-500">
                        {prof.admissionNo} &bull; {prof.classLabel}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-teal-700" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSiblingChoices([])}
                className="w-full py-2 text-xs font-semibold text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                &larr; Back to login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1.5">
                  Mobile Number or Email Address *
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
                    placeholder="9810101001 or student@school.in"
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
                {loading ? 'Signing In...' : 'Sign In to Student Portal'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
