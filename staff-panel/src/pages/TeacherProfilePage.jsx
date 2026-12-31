import React, { useEffect, useState } from 'react';
import {
  BadgeCheck, Briefcase, GraduationCap, KeyRound, Landmark, MapPin, Save, ShieldCheck, User
} from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import { changeStaffPassword, updateStaffProfile } from '../services/staffPortalApi';

const PROFILE_TABS = [
  { id: 'personal', label: 'Personal & Contact', icon: User },
  { id: 'address', label: 'Address & Emergency', icon: MapPin },
  { id: 'education', label: 'Education & CTET', icon: GraduationCap },
  { id: 'account', label: 'Bank & KYC', icon: Landmark },
  { id: 'employment', label: 'Employment Desk', icon: Briefcase },
  { id: 'security', label: 'Password & Security', icon: KeyRound }
];

const EMPTY_FORM = {
  name: '',
  phone: '',
  alternatePhone: '',
  dateOfBirth: '',
  gender: '',
  maritalStatus: '',
  nationality: 'Indian',
  guardianOrSpouseName: '',
  bloodGroup: '',
  bio: '',
  address: '',
  currentCity: '',
  currentState: '',
  currentPin: '',
  permanentAddress: '',
  emergencyContactName: '',
  emergencyRelation: '',
  emergencyContact: '',
  qualification: '',
  specialization: '',
  universityName: '',
  passingYear: '',
  gradeOrPercentage: '',
  teachingCertificateType: '',
  ctetQualified: 'No',
  ctetRollNo: '',
  experience: '',
  previousSchool: '',
  languagesKnown: '',
  bankAccountHolder: '',
  bankName: '',
  bankBranch: '',
  bankAccountNumber: '',
  ifscCode: '',
  bankAccountType: 'Savings',
  bankLast4: '',
  panNumber: '',
  aadhaarLast4: '',
  uanNumber: '',
  esiNumber: ''
};

function mapProfileToForm(profile = {}, user = {}) {
  const mapped = { ...EMPTY_FORM };
  for (const key of Object.keys(EMPTY_FORM)) {
    if (profile?.[key] !== undefined && profile?.[key] !== null) {
      mapped[key] = String(profile[key]);
    }
  }
  if (!mapped.name && user?.name) mapped.name = user.name;
  return mapped;
}

const INPUT_CLS =
  'w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:outline-none focus:border-teal-600 text-xs';

export function TeacherProfilePage() {
  const { staffProfile, user, classTeacherSections, loadPortalMe, notify } = useStaffPortal();
  const [activeTab, setActiveTab] = useState('personal');
  const [form, setForm] = useState(() => mapProfileToForm(staffProfile, user));
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (staffProfile || user) {
      setForm(mapProfileToForm(staffProfile, user));
    }
  }, [staffProfile, user]);

  const completionFields = [
    'name', 'phone', 'dateOfBirth', 'gender', 'bloodGroup',
    'address', 'currentCity', 'emergencyContact',
    'qualification', 'specialization', 'universityName', 'experience',
    'bankAccountHolder', 'bankName', 'ifscCode', 'panNumber'
  ];
  const filledCount = completionFields.filter((f) => String(form[f] || '').trim().length > 0).length;
  const completionPct = Math.round((filledCount / completionFields.length) * 100);

  const updateField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  async function handleProfileSave(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      notify('Full Name and Primary Mobile Number are required.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await updateStaffProfile(form);
      notify(res.message || 'Teacher profile updated successfully!');
      loadPortalMe();
    } catch (err) {
      notify(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e) {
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
      const res = await changeStaffPassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword
      });
      notify(res.message || 'Password updated successfully!');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      notify(err.message || 'Failed to update password.');
    } finally {
      setSavingPwd(false);
    }
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top Faculty Identity Banner */}
      <div className="rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg shadow-teal-950/15">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-400/15 border border-teal-400/25 text-teal-200 text-[11px] font-bold">
            <BadgeCheck className="w-3.5 h-3.5" />
            {staffProfile?.empCode || user?.empCode || 'FACULTY'} &bull; {staffProfile?.dept || 'Teaching'}
          </div>
          <h2 className="text-xl font-display font-extrabold">{form.name || user?.name}</h2>
          <p className="text-xs text-teal-100/80">
            {user?.email} &bull; {staffProfile?.subject || staffProfile?.designation || user?.role}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-3 rounded-2xl bg-white/8 border border-white/15 text-xs min-w-[170px]">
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

          <div className="px-4 py-3 rounded-2xl bg-white/8 border border-white/15 text-xs">
            <span className="text-teal-200/80 block text-[10px] uppercase font-bold">Class Teacher</span>
            <strong className="text-sm">
              {classTeacherSections.length > 0
                ? classTeacherSections.map((c) => `${c.className}-${c.sectionName}`).join(', ')
                : 'Subject Faculty'}
            </strong>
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

      {/* Security Tab renders separate password form */}
      {activeTab === 'security' ? (
        <form onSubmit={handlePasswordSubmit} className="bento-card p-6 sm:p-8 rounded-[26px] max-w-2xl space-y-4 text-xs">
          <div>
            <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-teal-700" />
              Change Teacher Panel Password
            </h3>
            <p className="text-[11px] text-stone-500">
              Update your Teacher Portal login password anytime.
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
                placeholder="Re-enter new password"
                className={INPUT_CLS}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPwd}
            className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold disabled:opacity-50 cursor-pointer"
          >
            {savingPwd ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      ) : activeTab === 'employment' ? (
        <div className="bento-card p-6 sm:p-8 rounded-[26px] space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900">
                School &amp; HR Employment Record
              </h3>
              <p className="text-[11px] text-stone-500">
                Managed by School Administration / HR Department (read-only for faculty).
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-bold text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5" /> Official HR Record
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {[
              ['Employee Code', staffProfile?.empCode || user?.empCode || '—'],
              ['Official Email', user?.email || staffProfile?.email || '—'],
              ['Role & Category', `${staffProfile?.role || user?.role || '—'} (${staffProfile?.category || 'Teaching Faculty'})`],
              ['Department', staffProfile?.dept || '—'],
              ['Designation', staffProfile?.designation || 'Faculty'],
              ['Date of Joining', staffProfile?.joiningDate || 'Not Recorded'],
              ['Primary Subject', staffProfile?.subject || '—'],
              ['Classes Handled', staffProfile?.classes || 'As per Timetable'],
              ['Police Verification', staffProfile?.policeVerified || 'Verified'],
              ['POCSO Certification', staffProfile?.pocso || 'Certified'],
              ['Account Status', staffProfile?.isActive === false ? 'Inactive' : 'Active Faculty']
            ].map(([label, val]) => (
              <div key={label} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                <span className="text-stone-500 block text-[11px]">{label}</span>
                <strong className="text-stone-900 text-xs mt-0.5 block">{val}</strong>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Editable Profile Form covering Personal, Address, Education & Account Tabs */
        <form onSubmit={handleProfileSave} className="bento-card p-6 sm:p-8 rounded-[26px] space-y-6 text-xs">
          {activeTab === 'personal' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-extrabold text-stone-900 border-b border-stone-100 pb-3">
                Personal &amp; Contact Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Full Name *</label>
                  <input type="text" required value={form.name} onChange={(e) => updateField('name', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Primary Mobile *</label>
                  <input type="tel" required value={form.phone} onChange={(e) => updateField('phone', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Alternate / WhatsApp Mobile</label>
                  <input type="tel" placeholder="+91 98XXX-XXXXX" value={form.alternatePhone} onChange={(e) => updateField('alternatePhone', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Date of Birth</label>
                  <input type="date" value={form.dateOfBirth} onChange={(e) => updateField('dateOfBirth', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Gender</label>
                  <select value={form.gender} onChange={(e) => updateField('gender', e.target.value)} className={INPUT_CLS}>
                    <option value="">Select Gender</option>
                    {['Female', 'Male', 'Other'].map((g) => (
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
                  <label className="block font-bold text-stone-700 mb-1">Marital Status</label>
                  <select value={form.maritalStatus} onChange={(e) => updateField('maritalStatus', e.target.value)} className={INPUT_CLS}>
                    <option value="">Select Status</option>
                    {['Single', 'Married', 'Other'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Nationality</label>
                  <input type="text" value={form.nationality} onChange={(e) => updateField('nationality', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Father&apos;s / Spouse&apos;s Name</label>
                  <input type="text" placeholder="Full Name" value={form.guardianOrSpouseName} onChange={(e) => updateField('guardianOrSpouseName', e.target.value)} className={INPUT_CLS} />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block font-bold text-stone-700 mb-1">About Me / Teaching Bio</label>
                  <textarea
                    rows={3}
                    placeholder="Brief introduction, subject expertise, or teaching philosophy..."
                    value={form.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    className={INPUT_CLS}
                  />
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
                  <label className="block font-bold text-stone-700 mb-1">Present Address</label>
                  <input type="text" placeholder="House No., Street, Locality" value={form.address} onChange={(e) => updateField('address', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">City / District</label>
                  <input type="text" value={form.currentCity} onChange={(e) => updateField('currentCity', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">State</label>
                  <input type="text" value={form.currentState} onChange={(e) => updateField('currentState', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">PIN Code</label>
                  <input type="text" maxLength={10} value={form.currentPin} onChange={(e) => updateField('currentPin', e.target.value)} className={INPUT_CLS} />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-stone-700">Permanent Address</label>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'permanentAddress',
                          [form.address, form.currentCity, form.currentState, form.currentPin]
                            .filter(Boolean)
                            .join(', ')
                        )
                      }
                      className="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer"
                    >
                      Copy Present Address
                    </button>
                  </div>
                  <input type="text" placeholder="Permanent residence address" value={form.permanentAddress} onChange={(e) => updateField('permanentAddress', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Emergency Contact Person</label>
                  <input type="text" placeholder="Name" value={form.emergencyContactName} onChange={(e) => updateField('emergencyContactName', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Relation</label>
                  <select value={form.emergencyRelation} onChange={(e) => updateField('emergencyRelation', e.target.value)} className={INPUT_CLS}>
                    <option value="">Select Relation</option>
                    {['Spouse', 'Father', 'Mother', 'Sibling', 'Relative', 'Other'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Emergency Mobile Number</label>
                  <input type="tel" placeholder="+91 98XXX-XXXXX" value={form.emergencyContact} onChange={(e) => updateField('emergencyContact', e.target.value)} className={INPUT_CLS} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'education' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-extrabold text-stone-900 border-b border-stone-100 pb-3">
                Academic Qualifications, Certifications &amp; Experience
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Highest Qualification</label>
                  <input type="text" placeholder="e.g. M.Sc. Mathematics, B.Ed" value={form.qualification} onChange={(e) => updateField('qualification', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Specialization / Major Subjects</label>
                  <input type="text" placeholder="e.g. Physics, Pure Maths" value={form.specialization} onChange={(e) => updateField('specialization', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">University / Board</label>
                  <input type="text" placeholder="e.g. Delhi University" value={form.universityName} onChange={(e) => updateField('universityName', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Passing Year</label>
                  <input type="text" maxLength={8} placeholder="e.g. 2019" value={form.passingYear} onChange={(e) => updateField('passingYear', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Percentage / CGPA</label>
                  <input type="text" placeholder="e.g. 78.5% or 8.4 CGPA" value={form.gradeOrPercentage} onChange={(e) => updateField('gradeOrPercentage', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Professional Teaching Degree</label>
                  <select value={form.teachingCertificateType} onChange={(e) => updateField('teachingCertificateType', e.target.value)} className={INPUT_CLS}>
                    <option value="">Select Certification</option>
                    {['B.Ed', 'M.Ed', 'D.El.Ed / BTC', 'B.El.Ed', 'NTT / Montessori', 'Ph.D', 'Other'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">CTET / State TET Qualified</label>
                  <select value={form.ctetQualified} onChange={(e) => updateField('ctetQualified', e.target.value)} className={INPUT_CLS}>
                    <option value="No">No / Appearing</option>
                    <option value="Yes - Paper 1">Yes - Paper 1 (PRT)</option>
                    <option value="Yes - Paper 2">Yes - Paper 2 (TGT)</option>
                    <option value="Yes - Both">Yes - Both Papers</option>
                    <option value="State TET">State TET Qualified</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">CTET / TET Certificate No.</label>
                  <input type="text" placeholder="Roll / Certificate ID" value={form.ctetRollNo} onChange={(e) => updateField('ctetRollNo', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Total Teaching Experience</label>
                  <input type="text" placeholder="e.g. 6 Years" value={form.experience} onChange={(e) => updateField('experience', e.target.value)} className={INPUT_CLS} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-stone-700 mb-1">Previous School / Institution</label>
                  <input type="text" placeholder="Last organization name (if any)" value={form.previousSchool} onChange={(e) => updateField('previousSchool', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Languages Known</label>
                  <input type="text" placeholder="e.g. English, Hindi" value={form.languagesKnown} onChange={(e) => updateField('languagesKnown', e.target.value)} className={INPUT_CLS} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-extrabold text-stone-900 border-b border-stone-100 pb-3">
                Salary Bank Account &amp; Statutory KYC
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Account Holder Name (as per Passbook)</label>
                  <input type="text" value={form.bankAccountHolder} onChange={(e) => updateField('bankAccountHolder', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Bank Name</label>
                  <input type="text" placeholder="e.g. State Bank of India" value={form.bankName} onChange={(e) => updateField('bankName', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Branch Name</label>
                  <input type="text" placeholder="e.g. Sector 14 Branch" value={form.bankBranch} onChange={(e) => updateField('bankBranch', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Bank Account Number</label>
                  <input type="text" placeholder="Full Account No. (last 4 auto-synced)" value={form.bankAccountNumber} onChange={(e) => updateField('bankAccountNumber', e.target.value)} className={INPUT_CLS} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">IFSC Code</label>
                  <input type="text" placeholder="e.g. SBIN0001234" value={form.ifscCode} onChange={(e) => updateField('ifscCode', e.target.value.toUpperCase())} className={`${INPUT_CLS} uppercase font-mono`} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Account Type</label>
                  <select value={form.bankAccountType} onChange={(e) => updateField('bankAccountType', e.target.value)} className={INPUT_CLS}>
                    {['Savings', 'Salary', 'Current'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">PAN Number</label>
                  <input type="text" maxLength={12} placeholder="ABCDE1234F" value={form.panNumber} onChange={(e) => updateField('panNumber', e.target.value.toUpperCase())} className={`${INPUT_CLS} uppercase font-mono`} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Aadhaar Last 4 Digits</label>
                  <input type="text" maxLength={14} placeholder="e.g. 9012" value={form.aadhaarLast4} onChange={(e) => updateField('aadhaarLast4', e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">EPF / UAN Number</label>
                  <input type="text" placeholder="12-digit UAN (optional)" value={form.uanNumber} onChange={(e) => updateField('uanNumber', e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">ESIC Number (if applicable)</label>
                  <input type="text" placeholder="ESI IP Number (optional)" value={form.esiNumber} onChange={(e) => updateField('esiNumber', e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-stone-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              All tabs save together directly to your Faculty Profile record.
            </span>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4 text-teal-300" />
              {savingProfile ? 'Saving Profile...' : 'Save Teacher Profile'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
