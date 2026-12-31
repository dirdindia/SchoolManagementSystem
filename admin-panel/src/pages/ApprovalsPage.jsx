import React, { useEffect, useState } from 'react';
import {
  Award, CalendarCheck2, CheckCircle2, ChevronLeft, ChevronRight, Clock, FileCheck2, LifeBuoy, Search, ShieldAlert, XCircle
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import { fetchCertificateRequests, reviewCertificateRequest } from '../services/certificatesApi';
import { fetchSchoolProfile } from '../services/schoolProfileApi';
import { OfficialCertificateModal } from '../components/OfficialCertificateModal';
import { StaffLeaveApprovalsTab } from '../components/StaffLeaveApprovalsTab';
import { ParentGrievanceApprovalsTab } from '../components/ParentGrievanceApprovalsTab';

export function ApprovalsPage() {
  const { showAlert, confirmAction } = useAlertConfirm();
  const { selectedYearId, selectedYear } = useFinancialYear();
  const [activeTab, setActiveTab] = useState('certificates');

  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({ pending: 0, underReview: 0, issued: 0, rejected: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  const [schoolProfile, setSchoolProfile] = useState({});
  const [previewCert, setPreviewCert] = useState(null);

  useEffect(() => {
    fetchSchoolProfile()
      .then((sp) => setSchoolProfile(sp || {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setAppliedSearch(search.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  async function loadQueue() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchCertificateRequests({
        financialYearId: selectedYearId,
        status: statusFilter,
        certificateType: typeFilter,
        search: appliedSearch,
        page,
        limit: 10
      });
      setRows(res.data || []);
      setStats(res.stats || { pending: 0, underReview: 0, issued: 0, rejected: 0 });
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch (err) {
      showAlert(err.message || 'Failed to load approvals queue', 'danger');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQueue();
  }, [selectedYearId, statusFilter, typeFilter, appliedSearch, page]);

  const handleDecision = async (item, nextStatus) => {
    const isApprove = nextStatus === 'Approved & Issued';
    const isTcDue =
      isApprove &&
      item.certificateType === 'Transfer Certificate (TC)' &&
      item.nocChecks &&
      !item.nocChecks.feeClear;

    const ok = await confirmAction({
      title: isApprove
        ? `Approve & Issue ${item.certificateType}?`
        : nextStatus === 'Under Review'
        ? `Mark ${item.requestNo} Under Review?`
        : `Reject ${item.requestNo}?`,
      message: isTcDue
        ? `WARNING: Student ${item.studentName} still has ₹${Number(
            item.nocChecks.feePendingAmount || 0
          ).toLocaleString('en-IN')} pending fee dues. Approve anyway with Admin NOC override and issue Transfer Certificate?`
        : isApprove
        ? `Generate official certificate number for ${item.studentName} (${item.admissionNo}) and notify the Student Portal immediately.`
        : `Update ${item.requestNo} (${item.studentName}) to ${nextStatus} and notify Student Portal.`,
      confirmText: isTcDue ? 'Override NOC & Issue TC' : isApprove ? 'Approve & Issue' : nextStatus,
      cancelText: 'Cancel',
      variant: nextStatus === 'Rejected' || isTcDue ? 'danger' : 'primary'
    });
    if (!ok) return;

    try {
      const res = await reviewCertificateRequest(item._id, {
        status: nextStatus,
        adminRemarks:
          nextStatus === 'Approved & Issued'
            ? isTcDue
              ? 'Issued with Admin Fee NOC Override'
              : 'Verified & Issued by School Office'
            : nextStatus === 'Under Review'
            ? 'Level 1 NOC Verification in progress'
            : 'Request declined by School Office',
        forceOverrideFeeNoc: isTcDue
      });
      showAlert(res.message || `Updated ${item.requestNo}`, isApprove ? 'success' : 'info');
      await loadQueue();
      if (isApprove && res.data) {
        setPreviewCert(res.data);
      }
    } catch (err) {
      showAlert(err.message || 'Failed to update approval request', 'danger');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-stone-200 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('certificates')}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'certificates'
              ? 'bg-[#0F2A26] text-white'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          Certificates &amp; TC Queue
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('staff-leaves')}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'staff-leaves'
              ? 'bg-[#0F2A26] text-white'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <CalendarCheck2 className="w-3.5 h-3.5" />
          Staff Leave Workflow Queue
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('grievances')}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'grievances'
              ? 'bg-[#0F2A26] text-white'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          Parent Grievances &amp; Feedback
        </button>
      </div>

      {activeTab === 'staff-leaves' ? (
        <StaffLeaveApprovalsTab />
      ) : activeTab === 'grievances' ? (
        <ParentGrievanceApprovalsTab />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Pending Certificate / TC</span>
          <p className="text-2xl font-display font-extrabold text-orange-600 mt-1">{stats.pending} Pending</p>
          <span className="text-[11px] text-stone-400">Awaiting L1 / Office action</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Under NOC Review</span>
          <p className="text-2xl font-display font-extrabold text-sky-700 mt-1">{stats.underReview} Active</p>
          <span className="text-[11px] text-stone-400">Fee, Library &amp; Transport check</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Approved &amp; Issued</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{stats.issued} Issued</p>
          <span className="text-[11px] text-stone-400">Synced live to Student Portal</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Governance Policy</span>
          <p className="text-sm font-bold text-stone-900 mt-1.5 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-teal-700" /> Dual-Sign &amp; Fee NOC
          </p>
          <span className="text-[11px] text-stone-400">Every issue stamps certificate #</span>
        </div>
      </div>

      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-teal-700" />
              Certificates, TC &amp; Governance Approvals Queue (FY {selectedYear?.label})
            </h2>
            <p className="text-xs text-stone-500">
              Review student Bonafide, Character, Fee Paid &amp; Transfer Certificate requests with live Fee NOC status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Req #, Cert #, Student..."
                className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:border-teal-600"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
            >
              {['All', 'Bonafide Certificate', 'Character Certificate', 'Fee Paid Certificate', 'Transfer Certificate (TC)'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <div className="flex bg-stone-100 p-1 rounded-xl">
              {['All', 'Pending', 'Under Review', 'Approved & Issued', 'Rejected'].map((st) => (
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
          <div className="py-12 text-center text-xs text-stone-500">Loading approval queue...</div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-xs text-stone-500">
            No student certificate or TC requests match the selected filter in FY {selectedYear?.label}.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((item) => {
              const isFinal = item.status === 'Approved & Issued' || item.status === 'Rejected';
              return (
                <div
                  key={item._id}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-900">
                        {item.requestNo}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                        {item.certificateType}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          item.nocChecks?.feeClear
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {item.nocChecks?.feeClear
                          ? 'Fee NOC Cleared'
                          : `Fee Due: ₹${Number(item.nocChecks?.feePendingAmount || 0).toLocaleString('en-IN')}`}
                      </span>
                      {item.certificateNo && (
                        <span className="font-mono text-[10px] font-bold text-stone-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {item.certificateNo}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-bold text-stone-900">
                      {item.studentName} ({item.admissionNo}) &bull; {item.className}-{item.sectionName}
                    </p>
                    <p className="text-xs text-stone-600">
                      Purpose: <strong className="text-stone-800">{item.purpose}</strong>
                      {item.destinationSchool ? ` • Destination: ${item.destinationSchool}` : ''}
                      {item.lastAttendedDate ? ` • Last Attended: ${item.lastAttendedDate}` : ''}
                    </p>
                    {item.remarks && (
                      <p className="text-[11px] text-stone-500">Student Note: {item.remarks}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!isFinal ? (
                      <>
                        {item.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => handleDecision(item, 'Under Review')}
                            className="px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5" /> Under Review
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDecision(item, 'Approved & Issued')}
                          className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" /> Approve &amp; Issue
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
                      <>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border ${
                            item.status === 'Approved & Issued'
                              ? 'bg-teal-50 text-teal-800 border-teal-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.status === 'Approved & Issued' && (
                          <button
                            type="button"
                            onClick={() => setPreviewCert(item)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Award className="w-3.5 h-3.5 text-teal-300" /> Print Certificate
                          </button>
                        )}
                      </>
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

      <OfficialCertificateModal
        certificate={previewCert}
        schoolProfile={schoolProfile}
        yearLabel={selectedYear?.label}
        onClose={() => setPreviewCert(null)}
      />
        </>
      )}
    </div>
  );
}
