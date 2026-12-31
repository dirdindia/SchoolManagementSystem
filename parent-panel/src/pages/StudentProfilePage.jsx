import React, { useEffect, useState } from 'react';
import {
  BadgeCheck, HeartPulse, KeyRound, MapPin, Printer, Save, ShieldCheck, User, Users
} from 'lucide-react';
import { useParentPortal } from '../context/ParentPortalContext';
import { changeStudentPassword, updateStudentProfile } from '../services/parentPortalApi';

const PROFILE_TABS = [
  { id: 'personal', label: 'Personal & Health', icon: HeartPulse },
  { id: 'parents', label: 'Parents & Guardian', icon: Users },
  { id: 'address', label: 'Address & Emergency', icon: MapPin },
  { id: 'id-card', label: 'Digital ID Card', icon: BadgeCheck },
  { id: 'security', label: 'Password & Security', icon: KeyRound }
];

const EMPTY_FORM = {
  gender: 'Male',
  dob: '',
  bloodGroup: '',
  nationality: 'Indian',
  religion: '',
  motherTongue: '',
  aadhaarLast4: '',
  previousSchool: '',
  medicalConditions: '',
  allergies: '',
  heightCm: '',
  weightKg: '',
  guardianName: '',
  guardianRelation: '',
  fatherName: '',
  fatherPhone: '',
  fatherOccupation: '',
  motherName: '',
  motherPhone: '',
  motherOccupation: '',
  phone: '',
  alternatePhone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  permanentAddress: '',
  emergencyContactName: '',
  emergencyContactPhone: ''
};

function mapStudentToForm(student = {}) {
  const mapped = { ...EMPTY_FORM };
  for (const key of Object.keys(EMPTY_FORM)) {
    if (student?.[key] !== undefined && student?.[key] !== null) {
      mapped[key] = String(student[key]);
    }
  }
  return mapped;
}

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST'
  );
}

const INPUT_CLS =
  'w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:outline-none focus:border-teal-600 text-xs';

export function StudentProfilePage() {
  const { student, enrollment, currentYear, schoolProfile, refreshProfile, notify } = useParentPortal();
  const [activeTab, setActiveTab] = useState('personal');
  const [form, setForm] = useState(() => mapStudentToForm(student));
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (student) {
      setForm(mapStudentToForm(student));
    }
  }, [student]);

  if (!student) return null;

  const classLabel = enrollment ? `${enrollment.className}-${enrollment.sectionName}` : '—';
  const roll = enrollment?.rollNo || '—';
  const commute = student.transportSlabName
    ? `${student.transportMode || 'Self Drop'} (${student.transportSlabName})`
    : student.transportMode || 'Self Drop';

  const completionFields = [
    'dob', 'bloodGroup', 'aadhaarLast4', 'motherTongue',
    'fatherName', 'motherName', 'guardianName', 'phone', 'email',
    'address', 'city', 'state', 'pinCode', 'emergencyContactPhone'
  ];
  const filledCount = completionFields.filter((f) => String(form[f] || '').trim().length > 0).length;
  const completionPct = Math.round((filledCount / completionFields.length) * 100);

  const updateField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  async function handleProfileSave(e) {
    e.preventDefault();
    if (!form.guardianName.trim() || !form.phone.trim()) {
      notify('Guardian Name and Primary Mobile are required.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await updateStudentProfile(form);
      notify(res.message || 'Student profile updated successfully!');
      refreshProfile();
    } catch (err) {
      notify(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (!pwdForm.currentPassword || !pwdForm.newPassword) {
      notify('Please enter current and new password.');
      return;
    }
    if (pwdForm.newPassword.length < 6) {
      notify('New password must be at least 6 characters.');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      notify('New password and confirmation do not match.');
      return;
    }

    setSavingPwd(true);
    try {
      const res = await changeStudentPassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword
      });
      notify(res.message || 'Password updated!');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      notify(err.message || 'Failed to update password.');
    } finally {
      setSavingPwd(false);
    }
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #student-digital-id-card, #student-digital-id-card * { visibility: visible !important; }
          #student-digital-id-card {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* Top Student Identity Banner */}
      <div className="rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg shadow-teal-950/15">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-teal-400/15 border border-teal-400/30 text-teal-200 font-display font-extrabold text-xl flex items-center justify-center shrink-0">
            {getInitials(student.name)}
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-400/15 border border-teal-400/25 text-teal-200 text-[11px] font-bold">
              <User className="w-3 h-3" />
              Adm: {student.admissionNo} &bull; Class {classLabel} &bull; Roll #{roll}
            </div>
            <h2 className="text-xl font-display font-extrabold">{student.name}</h2>
            <p className="text-xs text-teal-100/80">
              {student.house ? `${student.house} House • ` : ''}
              APAAR: {student.apaarId || 'Not Linked'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-3 rounded-2xl bg-white/8 border border-white/15 text-xs min-w-[175px]">
            <div className="flex items-center justify-between text-[11px] text-teal-200 font-bold mb-1">
              <span>Profile Completion</span>
              <span>{completionPct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-teal-400 rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-stone-200/80 shadow-2xs">
        {PROFILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-[#0F2A26] text-white shadow-sm'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-teal-300' : 'text-stone-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'id-card' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-display font-bold text-stone-900 flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 text-teal-700" />
                  Digital Student Identity Card
                </h3>
                <p className="text-xs text-stone-500">
                  Official session ID card for FY {currentYear?.label || '—'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-teal-300" /> Print ID Card
              </button>
            </div>

            <div
              id="student-digital-id-card"
              className="mx-auto w-[310px] rounded-2xl overflow-hidden border border-stone-300 shadow-lg bg-white text-stone-900"
            >
              <div className="bg-gradient-to-br from-[#0F2A26] to-slate-900 text-white px-4 py-3.5 text-center">
                <div className="text-[9px] uppercase tracking-[0.2em] text-amber-300 font-bold">
                  Student Identity Card
                </div>
                <div className="text-sm font-display font-extrabold leading-tight mt-0.5">
                  {schoolProfile?.name || 'School ERP Campus'}
                </div>
                <div className="text-[10px] text-teal-100/80 mt-0.5 truncate">
                  {[schoolProfile?.city, schoolProfile?.state].filter(Boolean).join(', ') ||
                    [schoolProfile?.board, schoolProfile?.affiliationNo ? `Aff. ${schoolProfile.affiliationNo}` : '']
                      .filter(Boolean)
                      .join(' • ') ||
                    'Official Student Portal'}
                </div>
              </div>

              <div className="bg-amber-50 border-b border-amber-200 px-4 py-1 flex items-center justify-between text-[10px] font-bold text-amber-900">
                <span>Session: {currentYear?.label || '—'}</span>
                <span>Adm No: {student.admissionNo}</span>
              </div>

              <div className="p-4 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-teal-50 border-2 border-teal-800/20 text-teal-900 font-display font-extrabold text-2xl flex items-center justify-center">
                  {getInitials(student.name)}
                </div>
                <h4 className="text-base font-display font-extrabold text-stone-900 mt-2.5">
                  {student.name}
                </h4>
                <p className="text-xs font-bold text-teal-800 mt-0.5">
                  Class {classLabel} &bull; Roll #{roll}
                </p>
                {student.house && (
                  <span className="mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {student.house} House
                  </span>
                )}

                <div className="w-full mt-3.5 pt-3 border-t border-stone-200 text-left space-y-1.5 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">Father / Guardian</span>
                    <strong className="text-stone-900 text-right truncate">{student.guardianName}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">Emergency Phone</span>
                    <strong className="text-stone-900 font-mono">{student.phone}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">DOB / Blood Group</span>
                    <strong className="text-stone-900">
                      {student.dob || '—'} / {student.bloodGroup || '—'}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">Commute</span>
                    <strong className="text-stone-900 text-right truncate">{commute}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-stone-50 border-t border-stone-200 px-4 py-2 flex items-center justify-between text-[9px] text-stone-500">
                <span>{schoolProfile?.phone || 'Principal Office'}</span>
                <span className="font-bold text-stone-800">Principal / Auth. Sign</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-3 text-xs">
            <h3 className="text-base font-display font-bold text-stone-900">Official School Record</h3>
            <p className="text-[11px] text-stone-500">
              Admission, class enrollment &amp; transport slab details are maintained by the School Office.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              {[
                ['Admission No.', student.admissionNo],
                ['APAAR ID', student.apaarId || 'Not Linked'],
                ['Class & Section', classLabel],
                ['Roll Number', `#${roll}`],
                ['House', student.house || 'Not Assigned'],
                ['Category', student.category || 'General'],
                ['Commute Mode', commute],
                ['Status', student.status || 'Active']
              ].map(([label, val]) => (
                <div key={label} className="p-3 rounded-2xl bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[11px]">{label}</span>
                  <strong className="text-stone-900 mt-0.5 block">{val}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : activeTab === 'security' ? (
        <form onSubmit={handleChangePassword} className="bento-card p-6 sm:p-8 rounded-[26px] max-w-2xl space-y-4 text-xs">
          <div>
            <h3 className="text-base font-display font-bold text-stone-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-teal-700" />
              Change Parent Portal Password
            </h3>
            <p className="text-[11px] text-stone-500">
              Default Parent password is <code className="font-mono">parent@123</code> (separate from Student Portal login).
            </p>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Current Password *</label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              placeholder="Enter current password"
              className={INPUT_CLS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">New Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                placeholder="Min 6 characters"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">Confirm New Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={pwdForm.confirmPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className={INPUT_CLS}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPwd}
            className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold disabled:opacity-60 cursor-pointer"
          >
            {savingPwd ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleProfileSave} className="bento-card p-6 sm:p-8 rounded-[26px] space-y-6 text-xs">
          {activeTab === 'personal' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-extrabold text-stone-900 border-b border-stone-100 pb-3">
                Personal &amp; Health Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Date of Birth</label>
                  <input type="date" value={form.dob} onChange={(e) => updateField('dob', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Gender</label>
                  <select value={form.gender} onChange={(e) => updateField('gender', e.target.value)} className={INPUT_CLS}>
                    {['Male', 'Female', 'Other'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Blood Group</label>
                  <select value={form.bloodGroup} onChange={(e) => updateField('bloodGroup', e.target.value)} className={INPUT_CLS}>
                    <option value="">Select Blood Group</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Nationality</label>
                  <input type="text" value={form.nationality} onChange={(e) => updateField('nationality', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mother Tongue</label>
                  <input type="text" placeholder="e.g. Hindi, English" value={form.motherTongue} onChange={(e) => updateField('motherTongue', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Religion</label>
                  <input type="text" placeholder="Optional" value={form.religion} onChange={(e) => updateField('religion', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Aadhaar Last 4 Digits</label>
                  <input type="text" maxLength={14} placeholder="e.g. 9012" value={form.aadhaarLast4} onChange={(e) => updateField('aadhaarLast4', e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Height (cm)</label>
                  <input type="text" placeholder="e.g. 152 cm" value={form.heightCm} onChange={(e) => updateField('heightCm', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Weight (kg)</label>
                  <input type="text" placeholder="e.g. 42 kg" value={form.weightKg} onChange={(e) => updateField('weightKg', e.target.value)} className={INPUT_CLS} />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block font-bold text-stone-700 mb-1">Previous School (if transferred)</label>
                  <input type="text" placeholder="Previous school name & city" value={form.previousSchool} onChange={(e) => updateField('previousSchool', e.target.value)} className={INPUT_CLS} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-stone-700 mb-1">Known Allergies</label>
                  <input type="text" placeholder="e.g. Dust, Peanuts, None" value={form.allergies} onChange={(e) => updateField('allergies', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Medical Conditions / Notes</label>
                  <input type="text" placeholder="e.g. Asthma inhaler, Specs, None" value={form.medicalConditions} onChange={(e) => updateField('medicalConditions', e.target.value)} className={INPUT_CLS} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'parents' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-extrabold text-stone-900 border-b border-stone-100 pb-3">
                Parents &amp; Guardian Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Primary Guardian Name *</label>
                  <input type="text" required value={form.guardianName} onChange={(e) => updateField('guardianName', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Guardian Relation</label>
                  <select value={form.guardianRelation} onChange={(e) => updateField('guardianRelation', e.target.value)} className={INPUT_CLS}>
                    <option value="">Select Relation</option>
                    {['Father', 'Mother', 'Grandparent', 'Uncle / Aunt', 'Sibling', 'Other'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Registered Mobile *</label>
                  <input type="tel" required value={form.phone} onChange={(e) => updateField('phone', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Parent / Student Email</label>
                  <input type="email" placeholder="parent@example.com" value={form.email} onChange={(e) => updateField('email', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Alternate Mobile</label>
                  <input type="tel" placeholder="+91 98XXX-XXXXX" value={form.alternatePhone} onChange={(e) => updateField('alternatePhone', e.target.value)} className={INPUT_CLS} />
                </div>
                <div className="hidden lg:block" />

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Father&apos;s Name</label>
                  <input type="text" value={form.fatherName} onChange={(e) => updateField('fatherName', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Father&apos;s Mobile</label>
                  <input type="tel" value={form.fatherPhone} onChange={(e) => updateField('fatherPhone', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Father&apos;s Occupation</label>
                  <input type="text" placeholder="e.g. Business, Service, Govt" value={form.fatherOccupation} onChange={(e) => updateField('fatherOccupation', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mother&apos;s Name</label>
                  <input type="text" value={form.motherName} onChange={(e) => updateField('motherName', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mother&apos;s Mobile</label>
                  <input type="tel" value={form.motherPhone} onChange={(e) => updateField('motherPhone', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mother&apos;s Occupation</label>
                  <input type="text" placeholder="e.g. Homemaker, Teacher, Doctor" value={form.motherOccupation} onChange={(e) => updateField('motherOccupation', e.target.value)} className={INPUT_CLS} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'address' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-extrabold text-stone-900 border-b border-stone-100 pb-3">
                Residential Address &amp; Emergency Contact
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block font-bold text-stone-700 mb-1">Present Residential Address</label>
                  <input type="text" placeholder="House No., Street, Sector / Locality" value={form.address} onChange={(e) => updateField('address', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">City / District</label>
                  <input type="text" value={form.city} onChange={(e) => updateField('city', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">State</label>
                  <input type="text" value={form.state} onChange={(e) => updateField('state', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">PIN Code</label>
                  <input type="text" maxLength={10} value={form.pinCode} onChange={(e) => updateField('pinCode', e.target.value)} className={INPUT_CLS} />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-stone-700">Permanent Address</label>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'permanentAddress',
                          [form.address, form.city, form.state, form.pinCode].filter(Boolean).join(', ')
                        )
                      }
                      className="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer"
                    >
                      Copy Present Address
                    </button>
                  </div>
                  <input type="text" placeholder="Permanent address" value={form.permanentAddress} onChange={(e) => updateField('permanentAddress', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Emergency Contact Name</label>
                  <input type="text" placeholder="Contact person" value={form.emergencyContactName} onChange={(e) => updateField('emergencyContactName', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Emergency Contact Phone</label>
                  <input type="tel" placeholder="+91 98XXX-XXXXX" value={form.emergencyContactPhone} onChange={(e) => updateField('emergencyContactPhone', e.target.value)} className={INPUT_CLS} />
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-stone-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              Name, Admission No., Class &amp; Transport slab stay verified by School Admin.
            </span>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4 text-teal-300" />
              {savingProfile ? 'Saving Profile...' : 'Save Student Profile'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
