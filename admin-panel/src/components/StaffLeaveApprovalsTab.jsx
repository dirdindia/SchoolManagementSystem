import React, { useEffect, useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Search,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import { fetchStaffLeaves, reviewStaffLeaveRequest } from '../services/staffLeavesApi';

export function StaffLeaveApprovalsTab() {
  const { showAlert, confirmAction } = useAlertConfirm();
  const { selectedYearId, selectedYear } = useFinancialYear();

  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({ pending: 0, level1Verified: 0, approved: 0, rejected: 0 });
  const [workflowRule, setWorkflowRule] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setAppliedSearch(search.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  async function loadLeaves() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchStaffLeaves({
        financialYearId: selectedYearId,
        status: statusFilter,
        search: appliedSearch,
        page,
        limit: 10
      });
      setRows(res.data || []);
      setStats(res.stats || { pending: 0, level1Verified: 0, approved: 0, rejected: 0 });
      setWorkflowRule(res.activeWorkflowRule || null);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch (err) {
      showAlert(err.message || 'Failed to load staff leave requests', 'danger');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeaves();
  }, [selectedYearId, statusFilter, appliedSearch, page]);

  async function handleDecision(item, nextStatus) {
    const needsL1Override =
      nextStatus === 'Approved' && item.requiresDualApproval && item.status === 'Pending';

    const ok = await confirmAction({
      title:
        nextStatus === 'Level 1 Verified'
          ? `Verify Level 1 for ${item.staffName}?`
          : needsL1Override
          ? `Override L1 & Approve ${item.daysCount || 1}-Day Leave?`
          : `${nextStatus === 'Approved' ? 'Approve' : 'Reject'} ${item.staffName}'s Leave?`,
      message: needsL1Override
        ? `Workflow rule "${item.workflowRuleName}" normally routes leaves > 3 days via ${item.level1Verifier} before ${item.level2Approver}. Confirm direct Admin/Principal approval override?`
        : `${item.leaveType} Leave (${item.fromDate} to ${item.toDate} • ${item.daysCount || 1} day(s)) will move to "${nextStatus}" and notify ${item.staffName}.`,
      confirmText: needsL1Override
        ? 'Override & Approve'
        : nextStatus === 'Level 1 Verified'
        ? 'Mark L1 Verified'
        : nextStatus,
      cancelText: 'Cancel',
      variant: nextStatus === 'Rejected' || needsL1Override ? 'danger' : 'primary'
    });
    if (!ok) return;

    try {
      const res = await reviewStaffLeaveRequest(item._id, {
        status: nextStatus,
        forceBypassLevel1: needsL1Override,
        remarks:
          nextStatus === 'Level 1 Verified'
            ? 'Level 1 HR verification completed'
            : nextStatus === 'Approved'
            ? needsL1Override
              ? 'Approved via Admin/Principal direct workflow override'
              : 'Leave approved'
            : 'Leave request declined'
      });
      showAlert(res.message || `Leave marked as ${nextStatus}`, nextStatus === 'Rejected' ? 'info' : 'success');
      await loadLeaves();
    } catch (err) {
      showAlert(err.message || 'Failed to update leave request', 'danger');
    }
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Pending Staff Leaves</span>
          <p className="text-2xl font-display font-extrabold text-orange-600 mt-1">{stats.pending} Pending</p>
          <span className="text-[11px] text-stone-400">Awaiting L1 / HR Review</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">L1 HR Verified</span>
          <p className="text-2xl font-display font-extrabold text-sky-700 mt-1">{stats.level1Verified} Queued</p>
          <span className="text-[11px] text-stone-400">Ready for Level 2 Final Approval</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Approved Leaves</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{stats.approved} Approved</p>
          <span className="text-[11px] text-stone-400">Notified in Teacher Portal</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Rejected Leaves</span>
          <p className="text-2xl font-display font-extrabold text-rose-700 mt-1">{stats.rejected} Declined</p>
          <span className="text-[11px] text-stone-400">FY {selectedYear?.label}</span>
        </div>
      </div>

      {/* Active Workflow Rule Banner */}
      <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <GitBranch className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-teal-950">
              Active Workflow Rule: {workflowRule?.triggerName || 'Staff Leave (> 3 Days)'}
            </p>
            <p className="text-teal-800/90 mt-0.5">
              L1 Verifier: <strong>{workflowRule?.level1Verifier || 'HR Manager'}</strong> &rarr; L2 Final Approver:{' '}
              <strong>{workflowRule?.level2Approver || 'Principal'}</strong> &bull; SLA:{' '}
              <strong>{workflowRule?.slaText || '24 Hours'}</strong> &bull; Escalation:{' '}
              <strong>{workflowRule?.escalationTo || 'School Admin'}</strong>
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white border border-teal-200 text-teal-800 font-bold text-[11px] shrink-0">
          {workflowRule ? 'Synced from /workflows' : 'Default HR Leave Rule'}
        </span>
      </div>

      {/* Queue List */}
      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <CalendarCheck2 className="w-4 h-4 text-teal-700" />
              Teacher &amp; Staff Leave Requests (FY {selectedYear?.label})
            </h2>
            <p className="text-xs text-stone-500">
              Leaves &gt; 3 days follow 2-step HR verification + Principal final approval as configured in Workflows.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Staff name, EMP code..."
                className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="flex flex-wrap bg-stone-100 p-1 rounded-xl">
              {['All', 'Pending', 'Level 1 Verified', 'Approved', 'Rejected'].map((st) => (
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
          <div className="py-12 text-center text-xs text-stone-500">Loading staff leave queue...</div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-xs text-stone-500">
            No staff leave requests match the selected filter in FY {selectedYear?.label}.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((item) => {
              const isFinal = item.status === 'Approved' || item.status === 'Rejected';
              return (
                <div
                  key={item._id}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-900">
                        {item.empCode || 'STAFF'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                        {item.leaveType} Leave &bull; {item.daysCount || 1} Day(s)
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          item.requiresDualApproval
                            ? 'bg-purple-50 text-purple-800 border-purple-200'
                            : 'bg-stone-100 text-stone-700 border-stone-200'
                        }`}
                      >
                        {item.requiresDualApproval ? '2-Step Workflow (>3d)' : 'Standard Workflow'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          item.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : item.status === 'Level 1 Verified'
                            ? 'bg-sky-50 text-sky-800 border-sky-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-stone-900">
                      {item.staffName} &bull; {item.fromDate} to {item.toDate}
                    </p>
                    <p className="text-xs text-stone-600">{item.reason}</p>
                    <p className="text-[11px] text-stone-500">
                      Stage: <strong className="text-stone-700">{item.workflowStage || 'Awaiting Review'}</strong>
                      {item.level1VerifiedByName ? ` • L1 Verified by ${item.level1VerifiedByName}` : ''}
                      {item.reviewedByName ? ` • Final by ${item.reviewedByName}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!isFinal ? (
                      <>
                        {item.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => handleDecision(item, 'Level 1 Verified')}
                            className="px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" /> Verify (L1)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDecision(item, 'Approved')}
                          className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecision(item, 'Rejected')}
                          className="px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-[11px] font-semibold text-stone-500">
                        {item.remarks || item.status}
                      </span>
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
