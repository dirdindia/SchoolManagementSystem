import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, ShieldCheck, MapPin, Phone, Mail, Globe, Award,
  Upload, RotateCcw, Save, CheckCircle2, FileText, Sparkles,
  Stamp, PenTool, Eye, Share2, Clock
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import {
  fetchSchoolProfile,
  saveSchoolProfile,
  resetSchoolProfileToDefault
} from '../services/schoolProfileApi';

const defaultSchoolProfile = {
  // 1. Identity & Board
  name: '',
  shortName: '',
  schoolCode: '',
  tagline: '',
  board: 'CBSE',
  affiliationNo: '',
  affiliationValidUpto: '',
  udiseCode: '',
  established: '',
  schoolType: '',
  medium: '',
  classesOffered: '',
  shiftPattern: '',

  // 2. Trust & Statutory
  trustName: '',
  trustRegNo: '',
  panNumber: '',
  gstin: '',
  fireNocNo: '',
  fireNocExpiry: '',
  rteQuotaStatus: '',

  // 3. Campus & Contacts
  address: '',
  city: '',
  state: '',
  pinCode: '',
  geoLocation: '',
  phone: '',
  admissionHelpline: '',
  infirmaryHotline: '',
  email: '',
  admissionsEmail: '',
  supportEmail: '',
  website: '',
  timings: '',

  // 4. Leadership, Signatures & Branding
  principalName: '',
  principalQualification: '',
  vicePrincipalName: '',
  logoUrl: '/school-logo.svg',
  signatureUrl: '',
  sealUrl: '',
  brandAccent: '#0D9488',

  // 5. Vision, Mission & Socials
  motto: '',
  vision: '',
  mission: '',
  youtube: '',
  instagram: '',
  linkedin: ''
};

export function SchoolProfilePage() {
  const { showAlert, confirmAction } = useAlertConfirm();

  const [profile, setProfile] = useState(defaultSchoolProfile);
  const [savedSnapshot, setSavedSnapshot] = useState(defaultSchoolProfile);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('identity'); // identity | trust | contacts | branding | preview
  const [saving, setSaving] = useState(false);

  const logoInputRef = useRef(null);
  const sigInputRef = useRef(null);
  const sealInputRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchSchoolProfile()
      .then((data) => {
        if (mounted && data) {
          const merged = { ...defaultSchoolProfile, ...data };
          setProfile(merged);
          setSavedSnapshot(merged);
        }
      })
      .catch(() => {
        // Fallback smoothly to defaults if backend unreachable
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const isDirty = useMemo(
    () => JSON.stringify(profile) !== JSON.stringify(savedSnapshot),
    [profile, savedSnapshot]
  );

  const completionPct = useMemo(() => {
    const trackedFields = [
      'name', 'shortName', 'schoolCode', 'affiliationNo', 'udiseCode',
      'trustName', 'panNumber', 'address', 'pinCode', 'phone',
      'admissionHelpline', 'email', 'website', 'principalName', 'vision', 'mission'
    ];
    const filled = trackedFields.filter(k => String(profile[k] || '').trim().length > 0).length;
    return Math.round((filled / trackedFields.length) * 100);
  }, [profile]);

  const updateField = (key, value) => {
    setProfile(prev => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = (key, label) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      showAlert(`${label} image should be under 1.5 MB.`, 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateField(key, String(reader.result));
      showAlert(`${label} ready! Click Save School Profile to sync across portals.`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await saveSchoolProfile(profile);
      const saved = { ...defaultSchoolProfile, ...res.data };
      setProfile(saved);
      setSavedSnapshot(saved);
      window.dispatchEvent(new CustomEvent('school-profile-updated', { detail: saved }));
      showAlert({
        title: 'School Profile Saved & Synced',
        message: 'Saved to MongoDB & synced live across Admin Sidebar and Landing Page.',
        type: 'success'
      });
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const ok = await confirmAction({
      title: 'Reset School Profile to Defaults?',
      message: 'This will restore all School Profile fields, crest, and letterhead settings back to the default institution configuration.',
      confirmText: 'Reset Profile',
      cancelText: 'Keep Current',
      variant: 'warning'
    });
    if (!ok) return;
    setSaving(true);
    try {
      const res = await resetSchoolProfileToDefault();
      const restored = { ...defaultSchoolProfile, ...res.data };
      setProfile(restored);
      setSavedSnapshot(restored);
      window.dispatchEvent(new CustomEvent('school-profile-updated', { detail: restored }));
      showAlert('Restored default school profile in database.', 'info');
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bento-card p-10 rounded-[26px] text-center text-xs font-semibold text-stone-500">
        Loading School Profile from database...
      </div>
    );
  }

  const tabs = [
    { id: 'identity', label: 'Identity & Board', icon: Building2 },
    { id: 'trust', label: 'Trust & Statutory', icon: ShieldCheck },
    { id: 'contacts', label: 'Campus & Contacts', icon: MapPin },
    { id: 'branding', label: 'Logo, Sign & Seal', icon: Stamp },
    { id: 'preview', label: 'Vision & Live Letterhead', icon: Eye }
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Studio Split Hero */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 4 Cols: Obsidian Forest Institutional Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="xl:col-span-4 rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] text-white p-6 sm:p-7 shadow-xl shadow-teal-950/15 flex flex-col justify-between gap-6 relative overflow-hidden"
        >
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-teal-400/15 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="relative group">
              <div className="w-24 h-24 rounded-3xl bg-white/10 border border-white/20 p-2.5 flex items-center justify-center shadow-lg backdrop-blur-sm overflow-hidden">
                <img
                  src={profile.logoUrl || '/school-logo.svg'}
                  alt="School Crest"
                  className="w-full h-full object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                title="Change School Crest"
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#071A17] flex items-center justify-center shadow-md transition-transform group-hover:scale-105"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <input ref={logoInputRef} type="file" accept="image/*" onChange={handleImageUpload('logoUrl', 'School Crest')} className="hidden" />
            </div>

            <h2 className="text-lg font-display font-extrabold tracking-tight mt-4">{profile.name}</h2>
            <p className="text-xs text-teal-200/90 font-medium mt-0.5 italic">"{profile.tagline}"</p>

            <div className="mt-3 flex flex-wrap justify-center gap-1.5 text-[10px] font-bold">
              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-teal-200">
                {profile.board} • {profile.affiliationNo}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-stone-200">
                UDISE: {profile.udiseCode}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-orange-500/20 border border-orange-400/30 text-orange-200">
                Code: {profile.schoolCode}
              </span>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-white/10 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-stone-300">Profile Completeness</span>
              <strong className="text-teal-300 tabular-nums">{completionPct}% Ready</strong>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                style={{ width: `${completionPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-300"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-stone-300 pt-1">
              <span>Head: <strong className="text-white">{profile.principalName}</strong></span>
              <span className="text-teal-300 font-semibold">Powered by DIRD</span>
            </div>
          </div>
        </motion.div>

        {/* Right 8 Cols: Studio Overview, Status Chips & Action Toolbar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="xl:col-span-8 bento-card studio-dot-grid rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-5 relative overflow-hidden"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-[11px] font-bold text-teal-800">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>Master Branding & Document Hub</span>
              </div>
              {isDirty ? (
                <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200 text-[11px] font-bold animate-pulse">
                  Unsaved Changes
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Synced Across All Portals
                </span>
              )}
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-display font-extrabold text-stone-900 tracking-tight">
                School Identity, Affiliation & Document Branding
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl leading-relaxed">
                Changes configured here automatically stamp every PDF Report Card, Fee Receipt, QR ID Card, Transfer Certificate, and Portal Header across the school ERP.
              </p>
            </div>

            {/* Live Mini Quick Facts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs tabular-nums">
              <div className="p-3 rounded-2xl bg-white/90 border border-stone-200/80">
                <span className="text-[10px] font-bold uppercase text-stone-400 block">Established</span>
                <strong className="text-stone-900 mt-0.5 block">{profile.established} ({Math.max(1, 2026 - Number(profile.established || 1998))} Yrs)</strong>
              </div>
              <div className="p-3 rounded-2xl bg-white/90 border border-stone-200/80">
                <span className="text-[10px] font-bold uppercase text-stone-400 block">Institution Type</span>
                <strong className="text-stone-900 mt-0.5 block truncate">{profile.schoolType}</strong>
              </div>
              <div className="p-3 rounded-2xl bg-white/90 border border-stone-200/80">
                <span className="text-[10px] font-bold uppercase text-stone-400 block">Fire Safety NOC</span>
                <strong className="text-teal-700 mt-0.5 block">{profile.fireNocExpiry}</strong>
              </div>
              <div className="p-3 rounded-2xl bg-white/90 border border-stone-200/80">
                <span className="text-[10px] font-bold uppercase text-stone-400 block">RTE/EWS Status</span>
                <strong className="text-orange-700 mt-0.5 block truncate">{profile.rteQuotaStatus}</strong>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/75 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-3.5 h-3.5 text-teal-300" />
                <span>{saving ? 'Saving...' : 'Save & Sync School Profile'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className="px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" /> Live Letterhead Preview
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
            </button>
          </div>
        </motion.div>
      </div>

      {/* 5-Tab Section Switcher */}
      <div className="bg-white p-2 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-wrap gap-1.5">
        {tabs.map(t => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
                active ? 'bg-[#0F2A26] text-white shadow-sm' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-teal-300' : 'text-stone-400'}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: IDENTITY & BOARD */}
      {activeTab === 'identity' && (
        <motion.div
          key="tab-identity"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bento-card p-6 sm:p-7 rounded-[26px] space-y-5"
        >
          <div className="border-b border-stone-100 pb-3.5">
            <h3 className="text-base font-display font-extrabold text-stone-900">School Identity & Board Affiliation</h3>
            <p className="text-xs text-stone-500">Core institution master attributes rendered across headers, LOC, and statutory exports</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="font-semibold text-stone-700 block mb-1.5">Full Official School Name *</label>
              <input type="text" required value={profile.name} onChange={e => updateField('name', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Short Display Name</label>
              <input type="text" value={profile.shortName} onChange={e => updateField('shortName', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="font-semibold text-stone-700 block mb-1.5">Institution Tagline / Slogan</label>
              <input type="text" value={profile.tagline} onChange={e => updateField('tagline', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Established Year</label>
              <input type="text" value={profile.established} onChange={e => updateField('established', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Education Board</label>
              <select value={profile.board} onChange={e => updateField('board', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold">
                <option value="CBSE">CBSE (Central Board)</option>
                <option value="ICSE / ISC">ICSE / ISC</option>
                <option value="CBSE + Cambridge">CBSE + Cambridge International</option>
                <option value="IB">IB Continuum</option>
                <option value="State Board">State Board</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Board Affiliation No. *</label>
              <input type="text" required value={profile.affiliationNo} onChange={e => updateField('affiliationNo', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono font-bold focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Board School Code</label>
              <input type="text" value={profile.schoolCode} onChange={e => updateField('schoolCode', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono font-bold focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">UDISE+ Code *</label>
              <input type="text" required value={profile.udiseCode} onChange={e => updateField('udiseCode', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono font-bold focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">School Type</label>
              <select value={profile.schoolType} onChange={e => updateField('schoolType', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <option>Day Scholar</option>
                <option>Residential Boarding</option>
                <option>Day + Residential Boarding</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Medium of Instruction</label>
              <input type="text" value={profile.medium} onChange={e => updateField('medium', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="font-semibold text-stone-700 block mb-1.5">Classes Offered</label>
              <input type="text" value={profile.classesOffered} onChange={e => updateField('classesOffered', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Shift Pattern</label>
              <select value={profile.shiftPattern} onChange={e => updateField('shiftPattern', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <option>Single Morning Shift</option>
                <option>Double Shift (Morning + Afternoon)</option>
              </select>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: TRUST & STATUTORY */}
      {activeTab === 'trust' && (
        <motion.div
          key="tab-trust"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bento-card p-6 sm:p-7 rounded-[26px] space-y-5"
        >
          <div className="border-b border-stone-100 pb-3.5">
            <h3 className="text-base font-display font-extrabold text-stone-900">Trust / Society Legal & Compliance Vault</h3>
            <p className="text-xs text-stone-500">Taxation, affiliation renewal, Fire Safety NOC, and statutory registration metadata (Doc §5.3.A)</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="font-semibold text-stone-700 block mb-1.5">Parent Trust / Society Name *</label>
              <input type="text" value={profile.trustName} onChange={e => updateField('trustName', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Society Registration No.</label>
              <input type="text" value={profile.trustRegNo} onChange={e => updateField('trustRegNo', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Trust / School PAN</label>
              <input type="text" value={profile.panNumber} onChange={e => updateField('panNumber', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono uppercase focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">GSTIN (If Applicable)</label>
              <input type="text" value={profile.gstin} onChange={e => updateField('gstin', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono uppercase focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Affiliation Valid Upto</label>
              <input type="date" value={profile.affiliationValidUpto} onChange={e => updateField('affiliationValidUpto', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Fire Safety NOC Certificate No.</label>
              <input type="text" value={profile.fireNocNo} onChange={e => updateField('fireNocNo', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Fire NOC Renewal Date</label>
              <input type="date" value={profile.fireNocExpiry} onChange={e => updateField('fireNocExpiry', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">RTE / EWS Compliance Status</label>
              <input type="text" value={profile.rteQuotaStatus} onChange={e => updateField('rteQuotaStatus', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-teal-50/70 border border-teal-200 text-teal-900 font-semibold focus:outline-none" />
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 3: CAMPUS & CONTACTS */}
      {activeTab === 'contacts' && (
        <motion.div
          key="tab-contacts"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bento-card p-6 sm:p-7 rounded-[26px] space-y-5"
        >
          <div className="border-b border-stone-100 pb-3.5">
            <h3 className="text-base font-display font-extrabold text-stone-900">Campus Location, Helplines & Official Emails</h3>
            <p className="text-xs text-stone-500">Printed on Transfer Certificates, Fee Receipts, Parent Circulars, and Website Footer</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="font-semibold text-stone-700 block mb-1.5">Street Address / Campus Landmark *</label>
              <input type="text" value={profile.address} onChange={e => updateField('address', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">City / District</label>
              <input type="text" value={profile.city} onChange={e => updateField('city', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">State / UT</label>
              <input type="text" value={profile.state} onChange={e => updateField('state', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">PIN Code</label>
              <input type="text" value={profile.pinCode} onChange={e => updateField('pinCode', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">GPS Geo-Location</label>
              <input type="text" value={profile.geoLocation} onChange={e => updateField('geoLocation', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1.5 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-teal-700" /> Reception Desk Phone</label>
              <input type="text" value={profile.phone} onChange={e => updateField('phone', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-orange-600" /> Admissions Helpline</label>
              <input type="text" value={profile.admissionHelpline} onChange={e => updateField('admissionHelpline', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-stone-500" /> Campus Working Hours</label>
              <input type="text" value={profile.timings} onChange={e => updateField('timings', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1.5 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-teal-700" /> Principal / Admin Email</label>
              <input type="email" value={profile.email} onChange={e => updateField('email', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-teal-700" /> Admissions Email</label>
              <input type="email" value={profile.admissionsEmail} onChange={e => updateField('admissionsEmail', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5 flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-teal-700" /> Official Website URL</label>
              <input type="url" value={profile.website} onChange={e => updateField('website', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 4: BRANDING, PRINCIPAL SIGNATURE & SCHOOL SEAL */}
      {activeTab === 'branding' && (
        <motion.div
          key="tab-branding"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bento-card p-6 sm:p-7 rounded-[26px] space-y-5">
            <div className="border-b border-stone-100 pb-3.5">
              <h3 className="text-base font-display font-extrabold text-stone-900">Leadership Signatories & Digital Stamp Assets</h3>
              <p className="text-xs text-stone-500">Upload custom PNG/SVG crest, Principal signature, and Official Round Seal used on QR Certificates</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1.5">Principal Full Name *</label>
                <input type="text" value={profile.principalName} onChange={e => updateField('principalName', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold focus:bg-white focus:border-teal-500 focus:outline-none" />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1.5">Principal Credentials</label>
                <input type="text" value={profile.principalQualification} onChange={e => updateField('principalQualification', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1.5">Vice Principal / Registrar Co-Sign</label>
                <input type="text" value={profile.vicePrincipalName} onChange={e => updateField('vicePrincipalName', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Upload Crest */}
              <div className="p-5 rounded-2xl bg-[#F6F5F0] border border-stone-200/90 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5"><Award className="w-4 h-4 text-teal-700" /> School Crest / Logo</span>
                  <span className="text-[10px] font-bold text-teal-700">SVG / PNG</span>
                </div>
                <div className="h-28 rounded-xl bg-white border border-stone-200 flex items-center justify-center p-3">
                  <img src={profile.logoUrl || '/school-logo.svg'} alt="Crest" className="max-h-full object-contain" />
                </div>
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="w-full py-2 rounded-xl bg-white hover:bg-teal-50 border border-stone-200 text-xs font-bold text-stone-800 flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-teal-700" /> Upload New Logo
                </button>
              </div>

              {/* Principal Digital Signature */}
              <div className="p-5 rounded-2xl bg-[#F6F5F0] border border-stone-200/90 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5"><PenTool className="w-4 h-4 text-teal-700" /> Principal Signature</span>
                  <span className="text-[10px] font-bold text-stone-500">Transparent PNG</span>
                </div>
                <div className="h-28 rounded-xl bg-white border border-stone-200 flex items-center justify-center p-3">
                  {profile.signatureUrl ? (
                    <img src={profile.signatureUrl} alt="Principal Signature" className="max-h-full object-contain" />
                  ) : (
                    <div className="text-center">
                      <div className="font-serif italic text-xl text-teal-900 select-none">Dr. S. Mukherji</div>
                      <span className="text-[10px] text-stone-400">Default Vector Digital Sign</span>
                    </div>
                  )}
                </div>
                <input ref={sigInputRef} type="file" accept="image/*" onChange={handleImageUpload('signatureUrl', 'Principal Signature')} className="hidden" />
                <button
                  type="button"
                  onClick={() => sigInputRef.current?.click()}
                  className="w-full py-2 rounded-xl bg-white hover:bg-teal-50 border border-stone-200 text-xs font-bold text-stone-800 flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-teal-700" /> Upload Signature
                </button>
              </div>

              {/* Official School Round Seal */}
              <div className="p-5 rounded-2xl bg-[#F6F5F0] border border-stone-200/90 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5"><Stamp className="w-4 h-4 text-orange-600" /> Official School Seal</span>
                  <span className="text-[10px] font-bold text-stone-500">Round Stamp</span>
                </div>
                <div className="h-28 rounded-xl bg-white border border-stone-200 flex items-center justify-center p-3">
                  {profile.sealUrl ? (
                    <img src={profile.sealUrl} alt="School Seal" className="max-h-full object-contain" />
                  ) : (
                    <div className="w-20 h-20 rounded-full border-2 border-dashed border-teal-700/70 flex flex-col items-center justify-center text-center p-1 text-teal-900">
                      <span className="text-[7px] font-extrabold uppercase leading-tight">{profile.shortName}</span>
                      <span className="text-[8px] font-bold text-orange-700 my-0.5">CBSE {profile.affiliationNo}</span>
                      <span className="text-[7px] font-semibold uppercase">VERIFIED SEAL</span>
                    </div>
                  )}
                </div>
                <input ref={sealInputRef} type="file" accept="image/*" onChange={handleImageUpload('sealUrl', 'Official Seal')} className="hidden" />
                <button
                  type="button"
                  onClick={() => sealInputRef.current?.click()}
                  className="w-full py-2 rounded-xl bg-white hover:bg-teal-50 border border-stone-200 text-xs font-bold text-stone-800 flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-teal-700" /> Upload Round Seal
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 5: VISION, SOCIAL LINKS & REAL-TIME LETTERHEAD PREVIEW */}
      {activeTab === 'preview' && (
        <motion.div
          key="tab-preview"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Editable Vision, Mission & Social Links */}
          <div className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4 text-xs">
            <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-teal-700" /> Vision, Mission & Social Channels
            </h3>
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Sanskrit / Institutional Motto</label>
              <input type="text" value={profile.motto} onChange={e => updateField('motto', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Vision Statement</label>
              <textarea rows={3} value={profile.vision} onChange={e => updateField('vision', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Mission Statement</label>
              <textarea rows={3} value={profile.mission} onChange={e => updateField('mission', e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">YouTube Handle</label>
                <input type="text" value={profile.youtube} onChange={e => updateField('youtube', e.target.value)} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Instagram Handle</label>
                <input type="text" value={profile.instagram} onChange={e => updateField('instagram', e.target.value)} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" />
              </div>
            </div>
          </div>

          {/* Real-Time A4 Document Letterhead Preview */}
          <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-display font-extrabold text-stone-900">Live Official Letterhead Preview</h3>
                <p className="text-[11px] text-stone-500">Auto-updates in real time as you edit any field across tabs</p>
              </div>
              <button
                type="button"
                onClick={() => showAlert('Generated sample A4 Letterhead PDF preview!', 'info')}
                className="px-3.5 py-1.5 rounded-xl bg-[#0F2A26] text-white text-xs font-semibold"
              >
                Test Print A4
              </button>
            </div>

            <div className="rounded-2xl border-2 border-stone-300 bg-white p-6 shadow-inner space-y-5 text-stone-900">
              {/* Official Document Header */}
              <div className="flex items-start justify-between gap-4 border-b-2 border-[#0F2A26] pb-4">
                <div className="flex items-center gap-3.5">
                  <img src={profile.logoUrl || '/school-logo.svg'} alt="Crest" className="w-14 h-14 object-contain" />
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-teal-700">{profile.trustName}</p>
                    <h4 className="text-lg font-display font-extrabold tracking-tight text-stone-900">{profile.name}</h4>
                    <p className="text-[11px] text-stone-600">
                      {profile.address}, {profile.city}, {profile.state} – {profile.pinCode}
                    </p>
                  </div>
                </div>
                <div className="text-right text-[10px] font-semibold text-stone-600 shrink-0">
                  <div>{profile.board} Affl: <strong className="text-stone-900">{profile.affiliationNo}</strong></div>
                  <div>School Code: <strong className="text-stone-900">{profile.schoolCode}</strong></div>
                  <div>UDISE+: <strong className="text-stone-900">{profile.udiseCode}</strong></div>
                </div>
              </div>

              {/* Sample Bonafide / Circular Preview Body */}
              <div className="py-4 space-y-3 text-xs text-stone-700 leading-relaxed">
                <div className="flex justify-between font-mono text-[11px] text-stone-500">
                  <span>Ref: GIS/2026-27/ADM/0109</span>
                  <span>Date: 10 Dec 2026</span>
                </div>
                <p className="font-bold text-center underline text-stone-900 text-sm pt-1">TO WHOMSOEVER IT MAY CONCERN</p>
                <p>
                  This is an official institutional document template issued under <strong>{profile.name}</strong> ({profile.classesOffered}). Our mission remains committed: <em>"{profile.motto}"</em>.
                </p>
              </div>

              {/* Document Signatory + Stamp Footer */}
              <div className="pt-4 border-t border-stone-200 flex items-end justify-between gap-4">
                <div className="text-[10px] text-stone-500 space-y-0.5">
                  <div><strong className="text-stone-700">Phone:</strong> {profile.phone} • <strong className="text-stone-700">Helpline:</strong> {profile.admissionHelpline}</div>
                  <div><strong className="text-stone-700">Email:</strong> {profile.email} • <strong className="text-stone-700">Web:</strong> {profile.website}</div>
                </div>

                <div className="flex items-end gap-4 shrink-0">
                  {profile.sealUrl ? (
                    <img src={profile.sealUrl} alt="Seal" className="w-14 h-14 object-contain opacity-85" />
                  ) : (
                    <div className="w-14 h-14 rounded-full border border-dashed border-teal-700 flex items-center justify-center text-[7px] font-bold text-teal-800 text-center p-1">
                      OFFICIAL SEAL
                    </div>
                  )}

                  <div className="text-center">
                    {profile.signatureUrl ? (
                      <img src={profile.signatureUrl} alt="Signature" className="h-8 mx-auto object-contain" />
                    ) : (
                      <div className="font-serif italic text-sm text-teal-900">{profile.principalName}</div>
                    )}
                    <div className="border-t border-stone-400 pt-0.5 text-[10px] font-bold text-stone-900">{profile.principalName}</div>
                    <div className="text-[9px] text-stone-500">Principal</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </form>
  );
}
