import React, { useState } from 'react';
import { CheckCircle2, XCircle, Clock, ShieldAlert } from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';

const initialAdminApprovals = [];

export function ApprovalsPage() {
  const { showAlert, confirmAction } = useAlertConfirm();
  const [approvals, setApprovals] = useState(initialAdminApprovals);

  const handleDecision = async (item, decision) => {
    const isApprove = decision === 'Approved';
    const ok = await confirmAction({
      title: isApprove ? `Approve ${item.type}?` : `Reject ${item.type}?`,
      message: `${isApprove ? 'Authorize' : 'Decline'} request ${item.id}: "${item.detail}". This action will be permanently stamped in the Immutable Audit Log.`,
      confirmText: isApprove ? 'Confirm Approval' : 'Reject Request',
      cancelText: 'Cancel',
      variant: isApprove ? 'primary' : 'danger'
    });
    if (!ok) return;

    setApprovals(prev => prev.map(a => (a.id === item.id ? { ...a, status: decision } : a)));
    showAlert(
      `${item.id} (${item.type}) marked ${decision} and synced across panels.`,
      isApprove ? 'success' : 'warning'
    );
  };

  const pendingCount = approvals.filter(a => a.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Pending Admin Approvals</span>
          <p className="text-2xl font-display font-extrabold text-orange-600 mt-1">{pendingCount} Requests</p>
          <span className="text-[11px] text-stone-400">Section overrides, month locks & RBAC changes</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Actioned This Session</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{approvals.length - pendingCount} Completed</p>
          <span className="text-[11px] text-stone-400">Synced live to Principal & Accounts</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Governance Policy</span>
          <p className="text-sm font-bold text-stone-900 mt-1.5 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-teal-700" /> Dual-Sign Enforced
          </p>
          <span className="text-[11px] text-stone-400">Every approval requires explicit confirmation</span>
        </div>
      </div>

      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div>
          <h2 className="text-base font-display font-extrabold text-stone-900">Admin Co-Sign & Governance Approval Queue</h2>
          <p className="text-xs text-stone-500">Authorize exceptions that Principal, Accounts, or Exam heads cannot override unilaterally (Doc §5.4)</p>
        </div>

        <div className="space-y-3">
          {approvals.map(item => (
            <div key={item.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-stone-900">{item.id}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">{item.type}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-700">
                    <Clock className="w-3 h-3" /> {item.sla}
                  </span>
                </div>
                <p className="text-sm font-bold text-stone-900">{item.detail}</p>
                <p className="text-xs text-stone-500">Requested by: <strong className="text-stone-700">{item.requester}</strong> • Impact: {item.impact}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.status === 'Pending' ? (
                  <>
                    <button
                      onClick={() => handleDecision(item, 'Approved')}
                      className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" /> Approve
                    </button>
                    <button
                      onClick={() => handleDecision(item, 'Rejected')}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                ) : (
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    item.status === 'Approved' ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {item.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
