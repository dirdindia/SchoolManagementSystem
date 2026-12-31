import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Send, XCircle } from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import { cancelStudentLeave, fetchStudentLeaves, submitStudentLeave } from '../services/studentPortalApi';

export function StudentLeavePage() {
  const { auth, selectedYearId, currentYear, notify } = useStudentPortal();
  const [leaves, setLeaves] = useState([]);
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState('');
  const [leaveForm, setLeaveForm] = useState({
    fromDate: '',
    toDate: '',
    leaveType: 'Medical',
    reason: ''
  });
  const [submittingLeave, setSubmittingLeave] = useState(false);

  async function loadLeaves(fyId = selectedYearId, targetPage = page) {
    if (!auth?.token || !fyId) return;
    setLoading(true);
    try {
      const res = await fetchStudentLeaves({ financialYearId: fyId, page: targetPage, limit: 8 });
      setLeaves(res.data || []);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch {
      setLeaves([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setPage(1);
  }, [selectedYearId]);

  useEffect(() => {
    if (selectedYearId) loadLeaves(selectedYearId, page);
  }, [auth?.token, selectedYearId, page]);

  async function handleLeaveSubmit(e) {
    e.preventDefault();
    if (!selectedYearId || !leaveForm.fromDate || !leaveForm.toDate || !leaveForm.reason.trim()) {
      notify('Please fill From Date, To Date and Reason.');
      return;
    }
    setSubmittingLeave(true);
    try {
      const res = await submitStudentLeave({
        financialYearId: selectedYearId,
        ...leaveForm
      });
      notify(res.message || 'Leave submitted!');
      setLeaveForm({ fromDate: '', toDate: '', leaveType: 'Medical', reason: '' });
      if (page !== 1) setPage(1);
      else await loadLeaves(selectedYearId, 1);
    } catch (err) {
      notify(err.message || 'Failed to submit leave.');
    } finally {
      setSubmittingLeave(false);
    }
  }

  async function handleCancelLeave(id) {
    setCancellingId(id);
    try {
      const res = await cancelStudentLeave(id);
      notify(res.message || 'Pending leave cancelled.');
      const nextPage = leaves.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) setPage(nextPage);
      else await loadLeaves(selectedYearId, nextPage);
    } catch (err) {
      notify(err.message || 'Failed to cancel leave request.');
    } finally {
      setCancellingId('');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleLeaveSubmit}
        className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4 text-xs"
      >
        <h3 className="text-base font-display font-bold text-stone-900">Apply for Leave</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-stone-700 mb-1">From Date</label>
            <input
              type="date"
              value={leaveForm.fromDate}
              onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
              required
            />
          </div>
          <div>
            <label className="block font-bold text-stone-700 mb-1">To Date</label>
            <input
              type="date"
              value={leaveForm.toDate}
              onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
              required
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Leave Type</label>
          <select
            value={leaveForm.leaveType}
            onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
          >
            {['Medical', 'Family', 'Personal', 'Other'].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Reason</label>
          <textarea
            rows={3}
            value={leaveForm.reason}
            onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
            placeholder="Write brief reason for absence..."
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submittingLeave || currentYear?.isLocked}
          className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5 text-teal-300" />
          {submittingLeave ? 'Submitting...' : 'Submit Leave Request'}
        </button>
      </form>

      <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-display font-bold text-stone-900">
            My Leave History (FY {currentYear?.label})
          </h3>
          <span className="text-xs font-semibold text-stone-500">{pag.total} request(s)</span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-stone-500">Loading leave requests...</div>
        ) : leaves.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-500">
            No leave applications submitted yet.
          </div>
        ) : (
          <div className="space-y-2.5 text-xs">
            {leaves.map((lv) => (
              <div
                key={lv._id}
                className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-bold text-stone-900">
                    {lv.fromDate} to {lv.toDate} ({lv.leaveType})
                  </div>
                  <div className="text-[11px] text-stone-600 mt-0.5">{lv.reason}</div>
                  {lv.remarks && (
                    <div className="text-[10px] text-stone-400 mt-0.5">Note: {lv.remarks}</div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      lv.status === 'Approved'
                        ? 'bg-teal-50 text-teal-800 border-teal-200'
                        : lv.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {lv.status}
                  </span>
                  {lv.status === 'Pending' && !currentYear?.isLocked && (
                    <button
                      type="button"
                      disabled={cancellingId === lv._id}
                      onClick={() => handleCancelLeave(lv._id)}
                      className="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                      title="Cancel Pending Leave"
                    >
                      <XCircle className="w-3 h-3" />
                      {cancellingId === lv._id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {pag.totalPages > 1 && (
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>
              Page {pag.page} of {pag.totalPages} ({pag.total} requests)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!pag.hasPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={!pag.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
