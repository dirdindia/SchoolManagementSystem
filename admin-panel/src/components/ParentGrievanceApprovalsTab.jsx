import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  LifeBuoy,
  Search,
  ShieldAlert
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import {
  fetchParentGrievancesAdmin,
  reviewParentGrievance
} from '../services/parentGrievancesApi';

const CATEGORIES = [
  'All',
  'Academic',
  'Fee & Billing',
  'Transport & Safety',
  'Facilities & Hygiene',
  'Staff & Discipline',
  'Suggestion / Feedback'
];

export function ParentGrievanceApprovalsTab() {
  const { showAlert, confirmAction } = useAlertConfirm();
  const { selectedYearId, selectedYear } = useFinancialYear();

  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({ open: 0, inReview: 0, resolved: 0, urgent: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  const [responseById, setResponseById] = useState({});

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setAppliedSearch(search.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  async function loadGrievances() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchParentGrievancesAdmin({
        financialYearId: selectedYearId,
        status: statusFilter,
        category: categoryFilter,
        search: appliedSearch,
        page,
        limit: 10
      });
      setRows(res.data || []);
      setStats(res.stats || { open: 0, inReview: 0, resolved: 0, urgent: 0 });
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch (err) {
      showAlert(err.message || 'Failed to load parent grievance tickets', 'danger');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGrievances();
  }, [selectedYearId, statusFilter, categoryFilter, appliedSearch, page]);

  async function handleUpdateStatus(item, nextStatus) {
    const customResponse = String(responseById[item._id] || '').trim();
    const ok = await confirmAction({
      title: nextStatus === 'Resolved' ? `Resolve Ticket ${item.ticketNo}?` : `Mark ${item.ticketNo} In Review?`,
      message:
        nextStatus === 'Resolved'
          ? `Mark "${item.subject}" as Resolved and send response notification to Parent Portal?`
          : `Assign "${item.subject}" to In Review and notify Parent Portal?`,
      confirmText: nextStatus === 'Resolved' ? 'Resolve & Notify' : 'Mark In Review',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (!ok) return;

    try {
      const res = await reviewParentGrievance(item._id, {
        status: nextStatus,
        adminResponse: customResponse
      });
      showAlert(res.message || `Updated ${item.ticketNo}`, 'success');
      setResponseById((prev) => ({ ...prev, [item._id]: '' }));
      await loadGrievances();
    } catch (err) {
      showAlert(err.message || 'Failed to update ticket', 'danger');
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Open Tickets</span>
          <p className="text-2xl font-display font-extrabold text-orange-600 mt-1">{stats.open} Open</p>
          <span className="text-[11px] text-stone-400">New parent submissions</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">In Review</span>
          <p className="text-2xl font-display font-extrabold text-sky-700 mt-1">{stats.inReview} Active</p>
          <span className="text-[11px] text-stone-400">School Office investigating</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Urgent Unresolved</span>
          <p className="text-2xl font-display font-extrabold text-rose-700 mt-1">{stats.urgent} Urgent</p>
          <span className="text-[11px] text-stone-400">Priority escalation needed</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Resolved Tickets</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{stats.resolved} Closed</p>
          <span className="text-[11px] text-stone-400">Synced live to Parent Portal</span>
        </div>
      </div>

      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <LifeBuoy className="w-4 h-4 text-teal-700" />
              Parent Feedback &amp; Grievance Desk (FY {selectedYear?.label})
            </h2>
            <p className="text-xs text-stone-500">
              Review parent tickets, respond with official remarks, and notify guardians in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ticket #, Subject..."
                className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:border-teal-600"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex bg-stone-100 p-1 rounded-xl">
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
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-stone-500">Loading grievance tickets...</div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-xs text-stone-500">
            No parent grievance tickets match the selected filter in FY {selectedYear?.label}.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((item) => {
              const isResolved = item.status === 'Resolved';
              return (
                <div
                  key={item._id}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-900">
                          {item.ticketNo}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                          {item.category}
                        </span>
                        {item.priority === 'Urgent' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold inline-flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3" /> Urgent
                          </span>
                        )}
                        {item.isAnonymous && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                            Anonymous Submission
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isResolved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : item.status === 'In Review'
                              ? 'bg-sky-50 text-sky-800 border-sky-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <p className="text-sm font-bold text-stone-900">{item.subject}</p>
                      <p className="text-xs text-stone-600">{item.description}</p>
                      <p className="text-[11px] text-stone-500">
                        Submitted by: <strong>{item.guardianName}</strong> ({item.studentName}
                        {item.classLabel ? ` • ${item.classLabel}` : ''})
                      </p>
                      {item.adminResponse && (
                        <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-950">
                          <strong>Office Response:</strong> {item.adminResponse}
                        </div>
                      )}
                    </div>

                    {!isResolved && !selectedYear?.isLocked && (
                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 min-w-[240px] shrink-0">
                        <input
                          type="text"
                          value={responseById[item._id] || ''}
                          onChange={(e) =>
                            setResponseById((prev) => ({ ...prev, [item._id]: e.target.value }))
                          }
                          placeholder="Official resolution remarks..."
                          className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs"
                        />
                        <div className="flex items-center gap-2">
                          {item.status === 'Open' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(item, 'In Review')}
                              className="flex-1 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Clock className="w-3.5 h-3.5" /> In Review
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(item, 'Resolved')}
                            className="flex-1 px-3 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" /> Resolve
                          </button>
                        </div>
                      </div>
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
              Page {pag.page} of {pag.totalPages} ({pag.total} tickets)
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
