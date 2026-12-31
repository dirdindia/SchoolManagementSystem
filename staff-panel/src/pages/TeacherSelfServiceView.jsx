import React, { useEffect, useState } from 'react';
import {
  BadgeCheck, CalendarCheck2, ChevronLeft, ChevronRight, KeyRound, Lock, Send, Trash2
} from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import {
  cancelMyLeave,
  changeStaffPassword,
  fetchMyLeaves,
  submitMyLeave
} from '../services/staffPortalApi';

export function TeacherProfilePasswordView() {
  const { staffProfile, user, classTeacherSections, notify: onNotify } = useStaffPortal();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  async function handlePasswordSubmit(e) {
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
      const res = await changeStaffPassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      onNotify?.(res.message || 'Password updated successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      onNotify?.(err.message || 'Failed to update password.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4 text-xs">
        <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
          <BadgeCheck className="w-4 h-4 text-teal-700" />
          My Faculty Profile &amp; Credentials
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="text-stone-500 block">Name &amp; Employee Code</span>
            <strong className="text-stone-900 text-sm">
              {staffProfile?.name || user?.name} ({staffProfile?.empCode || user?.empCode || '—'})
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="text-stone-500 block">Department &amp; Primary Subject</span>
            <strong className="text-stone-900 text-sm">
              {staffProfile?.dept || '—'} &bull; {staffProfile?.subject || '—'}
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="text-stone-500 block">Login Email</span>
            <strong className="text-stone-900">{user?.email}</strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
            <span className="text-stone-500 block">Phone &amp; Qualification</span>
            <strong className="text-stone-900">
              {staffProfile?.phone || '—'} &bull; {staffProfile?.qualification || '—'}
            </strong>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 flex items-center justify-between">
          <span className="text-teal-900 font-bold">Class Teacher Assignment</span>
          <strong className="text-teal-800">
            {classTeacherSections.length > 0
              ? classTeacherSections.map((c) => `${c.className}-${c.sectionName}`).join(', ')
              : 'Subject Faculty'}
          </strong>
        </div>
      </div>

      <form
        onSubmit={handlePasswordSubmit}
        className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4 text-xs"
      >
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-teal-700" />
            Change Panel Password
          </h3>
          <p className="text-[11px] text-stone-500">
            Update your Teacher Panel login password cleanly anytime.
          </p>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Current Password *</label>
          <input
            type="password"
            required
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            placeholder="Enter current password"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:outline-none focus:border-teal-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-stone-700 mb-1">New Password *</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              placeholder="Min 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:outline-none focus:border-teal-600"
            />
          </div>
          <div>
            <label className="block font-bold text-stone-700 mb-1">Confirm New Password *</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Re-enter new password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}

export function TeacherMyLeavesView() {
  const { currentYear, selectedYearId, notify: onNotify } = useStaffPortal();
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    leaveType: 'Casual',
    fromDate: '',
    toDate: '',
    reason: ''
  });

  async function loadMyLeaves() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchMyLeaves({ financialYearId: selectedYearId, page, limit: 8 });
      setRows(res.data || []);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMyLeaves();
  }, [selectedYearId, page]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedYearId || !form.fromDate || !form.toDate || !form.reason.trim()) {
      onNotify?.('Please fill From Date, To Date, and Reason.');
      return;
    }

    setSaving(true);
    try {
      const res = await submitMyLeave({ financialYearId: selectedYearId, ...form });
      onNotify?.(res.message || 'Leave application submitted!');
      setForm({ leaveType: 'Casual', fromDate: '', toDate: '', reason: '' });
      setPage(1);
      await loadMyLeaves();
    } catch (err) {
      onNotify?.(err.message || 'Failed to submit leave request.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCancelLeave(lv) {
    try {
      const res = await cancelMyLeave(lv._id);
      onNotify?.(res.message || 'Leave request cancelled.');
      await loadMyLeaves();
    } catch (err) {
      onNotify?.(err.message || 'Failed to cancel leave request.');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4 text-xs"
      >
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-teal-700" />
            Apply for Own Leave
          </h3>
          <p className="text-[11px] text-stone-500">
            Submits leave request to Principal &amp; HR with live notification alert.
          </p>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Leave Type</label>
          <select
            value={form.leaveType}
            onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
          >
            {['Casual', 'Medical', 'Earned', 'Duty', 'Other'].map((t) => (
              <option key={t} value={t}>
                {t} Leave
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-stone-700 mb-1">From Date *</label>
            <input
              type="date"
              required
              value={form.fromDate}
              onChange={(e) => setForm({ ...form, fromDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
            />
          </div>
          <div>
            <label className="block font-bold text-stone-700 mb-1">To Date *</label>
            <input
              type="date"
              required
              value={form.toDate}
              onChange={(e) => setForm({ ...form, toDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Reason *</label>
          <textarea
            rows={3}
            required
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="Reason / substitution note for HR & Principal..."
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <button
          type="submit"
          disabled={saving || currentYear?.isLocked}
          className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          {currentYear?.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5 text-teal-300" />}
          {saving ? 'Submitting...' : 'Submit Leave Application'}
        </button>
      </form>

      <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4">
        <h3 className="text-base font-display font-extrabold text-stone-900">
          My Leave History (FY {currentYear?.label})
        </h3>

        {loading ? (
          <div className="py-10 text-center text-xs text-stone-500">Loading leave history...</div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-500">
            No leave applications submitted in FY {currentYear?.label} yet.
          </div>
        ) : (
          <div className="space-y-2.5 text-xs">
            {rows.map((lv) => {
              const canCancel = lv.status === 'Pending' || lv.status === 'Level 1 Verified';
              return (
                <div
                  key={lv._id}
                  className="p-4 rounded-2xl bg-stone-50/90 border border-stone-200/80 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-stone-900">
                      {lv.fromDate} to {lv.toDate} ({lv.leaveType} Leave &bull; {lv.daysCount || 1}d)
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5">{lv.reason}</p>
                    {lv.workflowStage && (
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        Workflow: <strong className="text-stone-700">{lv.workflowStage}</strong>
                      </div>
                    )}
                    {lv.remarks && <div className="text-[11px] text-teal-800 mt-1">Note: {lv.remarks}</div>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        lv.status === 'Approved'
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : lv.status === 'Rejected'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : lv.status === 'Level 1 Verified'
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {lv.status}
                    </span>
                    {canCancel && !currentYear?.isLocked && (
                      <button
                        type="button"
                        onClick={() => handleCancelLeave(lv)}
                        title="Cancel leave request"
                        className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {pag.totalPages > 1 && (
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>
              Page {pag.page} of {pag.totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!pag.hasPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-xl border border-stone-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={!pag.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-xl border border-stone-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
