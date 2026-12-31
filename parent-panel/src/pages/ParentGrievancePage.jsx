import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LifeBuoy,
  Lock,
  Send,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import { useParentPortal } from '../context/ParentPortalContext';
import {
  fetchMyGrievances,
  submitParentGrievance,
  withdrawParentGrievance
} from '../services/parentPortalApi';

const CATEGORIES = [
  'Academic',
  'Fee & Billing',
  'Transport & Safety',
  'Facilities & Hygiene',
  'Staff & Discipline',
  'Suggestion / Feedback'
];

export function ParentGrievancePage() {
  const { auth, selectedYearId, currentYear, student, notify } = useParentPortal();

  const [tickets, setTickets] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    category: 'Suggestion / Feedback',
    priority: 'Normal',
    isAnonymous: false,
    subject: '',
    description: ''
  });

  async function loadTickets() {
    if (!auth?.token || !selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchMyGrievances({
        financialYearId: selectedYearId,
        status: statusFilter,
        page,
        limit: 6
      });
      setTickets(res.data || []);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, [auth?.token, selectedYearId, statusFilter, page]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedYearId || !form.subject.trim() || !form.description.trim()) {
      notify('Please enter Subject and Description.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitParentGrievance({
        financialYearId: selectedYearId,
        ...form
      });
      notify(res.message || 'Grievance / feedback ticket submitted!');
      setForm({
        category: 'Suggestion / Feedback',
        priority: 'Normal',
        isAnonymous: false,
        subject: '',
        description: ''
      });
      setPage(1);
      await loadTickets();
    } catch (err) {
      notify(err.message || 'Failed to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWithdraw(ticket) {
    try {
      const res = await withdrawParentGrievance(ticket._id);
      notify(res.message || 'Ticket withdrawn.');
      await loadTickets();
    } catch (err) {
      notify(err.message || 'Failed to withdraw ticket.');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Submit Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4 text-xs"
      >
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-teal-700" />
            Raise Feedback or Grievance
          </h3>
          <p className="text-[11px] text-stone-500">
            Directly routed to School Principal / Admin Office for resolution (Child: {student?.name}).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-stone-700 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-stone-700 mb-1">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
            >
              {['Normal', 'High', 'Urgent'].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Subject *</label>
          <input
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Brief title of your feedback or concern..."
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Detailed Description *</label>
          <textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe issue, bus route, dates, or suggestion..."
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50/60 border border-amber-200 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isAnonymous}
            onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
            className="mt-0.5 rounded accent-stone-900"
          />
          <div>
            <span className="font-bold text-amber-950 block">Submit Anonymously</span>
            <span className="text-[11px] text-amber-800/80">
              Admin/Principal sees only the ticket details and class level, keeping your name and phone confidential.
            </span>
          </div>
        </label>

        <button
          type="submit"
          disabled={submitting || currentYear?.isLocked}
          className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          {currentYear?.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5 text-teal-300" />}
          {submitting ? 'Submitting...' : 'Submit Ticket to School Office'}
        </button>
      </form>

      {/* Ticket List */}
      <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-display font-extrabold text-stone-900">
              My Submitted Tickets ({pag.total})
            </h3>
            <p className="text-[11px] text-stone-500">FY {currentYear?.label}</p>
          </div>

          <div className="flex bg-stone-100 p-1 rounded-xl text-xs">
            {['All', 'Open', 'In Review', 'Resolved'].map((st) => (
              <button
                type="button"
                key={st}
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  statusFilter === st ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-stone-500">Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-500">
            No feedback or grievance tickets found for FY {currentYear?.label}.
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            {tickets.map((t) => (
              <div
                key={t._id}
                className="p-4 rounded-2xl bg-stone-50/90 border border-stone-200/80 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-900">
                      {t.ticketNo}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                      {t.category}
                    </span>
                    {t.priority === 'Urgent' && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold inline-flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" /> Urgent
                      </span>
                    )}
                    {t.isAnonymous && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                        Anonymous
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        t.status === 'Resolved'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : t.status === 'In Review'
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {t.status}
                    </span>
                    {t.status === 'Open' && !currentYear?.isLocked && (
                      <button
                        type="button"
                        onClick={() => handleWithdraw(t)}
                        title="Withdraw ticket"
                        className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="font-bold text-sm text-stone-900">{t.subject}</p>
                <p className="text-stone-600">{t.description}</p>

                {t.adminResponse && (
                  <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 text-teal-950">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 block">
                      School Office Response {t.resolvedByName ? `(${t.resolvedByName})` : ''}
                    </span>
                    <p className="mt-0.5">{t.adminResponse}</p>
                  </div>
                )}
              </div>
            ))}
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
