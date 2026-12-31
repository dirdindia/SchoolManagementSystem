import React, { useState } from 'react';
import { BadgeCheck, KeyRound, Printer } from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import { changeStudentPassword } from '../services/studentPortalApi';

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

export function StudentIdCardView() {
  const { student, enrollment, currentYear, schoolProfile, notify: onNotify } = useStudentPortal();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  if (!student) return null;

  const classLabel = enrollment ? `${enrollment.className}-${enrollment.sectionName}` : '—';
  const roll = enrollment?.rollNo || '—';
  const commute = student.transportSlabName
    ? `${student.transportMode || 'Self Drop'} (${student.transportSlabName})`
    : student.transportMode || 'Self Drop';

  async function handleChangePassword(e) {
    e.preventDefault();
    if (!form.currentPassword || !form.newPassword) {
      onNotify?.('Please enter current and new password.');
      return;
    }
    if (form.newPassword.length < 6) {
      onNotify?.('New password must be at least 6 characters.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      onNotify?.('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await changeStudentPassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      onNotify?.(res.message || 'Password updated!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      onNotify?.(err.message || 'Failed to update password.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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

      {/* Left: Printable Digital Student ID Card */}
      <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-display font-bold text-slate-900 flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-cyan-700" />
              Digital Student Identity Card
            </h3>
            <p className="text-xs text-slate-500">
              Official session ID card for FY {currentYear?.label || '—'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-cyan-800 hover:bg-cyan-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print ID Card
          </button>
        </div>

        <div
          id="student-digital-id-card"
          className="mx-auto w-[310px] rounded-2xl overflow-hidden border border-slate-300 shadow-lg bg-white text-slate-900"
        >
          <div className="bg-gradient-to-br from-cyan-900 to-slate-900 text-white px-4 py-3.5 text-center">
            <div className="text-[9px] uppercase tracking-[0.2em] text-amber-300 font-bold">
              Student Identity Card
            </div>
            <div className="text-sm font-display font-extrabold leading-tight mt-0.5">
              {schoolProfile?.name || 'School ERP Campus'}
            </div>
            <div className="text-[10px] text-cyan-100/80 mt-0.5 truncate">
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
            <div className="w-20 h-20 rounded-2xl bg-cyan-50 border-2 border-cyan-800/20 text-cyan-900 font-display font-extrabold text-2xl flex items-center justify-center">
              {getInitials(student.name)}
            </div>
            <h4 className="text-base font-display font-extrabold text-slate-900 mt-2.5">
              {student.name}
            </h4>
            <p className="text-xs font-bold text-cyan-800 mt-0.5">
              Class {classLabel} &bull; Roll #{roll}
            </p>
            {student.house && (
              <span className="mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {student.house} House
              </span>
            )}

            <div className="w-full mt-3.5 pt-3 border-t border-slate-200 text-left space-y-1.5 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Father / Guardian</span>
                <strong className="text-slate-900 text-right truncate">{student.guardianName}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Emergency Phone</span>
                <strong className="text-slate-900 font-mono">{student.phone}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">DOB / Blood Group</span>
                <strong className="text-slate-900">
                  {student.dob || '—'} / {student.bloodGroup || '—'}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Commute</span>
                <strong className="text-slate-900 text-right truncate">{commute}</strong>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border-t border-slate-200 px-4 py-2 flex items-center justify-between text-[9px] text-slate-500">
            <span>{schoolProfile?.phone || 'Principal Office'}</span>
            <span className="font-bold text-slate-800">Principal / Auth. Sign</span>
          </div>
        </div>
      </div>

      {/* Right: Profile & Change Password */}
      <div className="lg:col-span-6 space-y-5">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3 text-xs">
          <h3 className="text-sm font-display font-bold text-slate-900">Student Profile Summary</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block">Admission No.</span>
              <strong className="text-slate-900 font-mono">{student.admissionNo}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block">APAAR ID</span>
              <strong className="text-slate-900 font-mono">{student.apaarId || 'Not Linked'}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block">Registered Mobile</span>
              <strong className="text-slate-900 font-mono">{student.phone}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block">Registered Email</span>
              <strong className="text-slate-900 truncate block">{student.email || 'Not Set'}</strong>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs"
        >
          <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-cyan-700" />
            Change Student Portal Password
          </h3>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              placeholder="Default is student@123 if unchanged"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">New Password</label>
              <input
                type="password"
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                placeholder="Min 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-cyan-800 hover:bg-cyan-900 text-white font-bold disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
