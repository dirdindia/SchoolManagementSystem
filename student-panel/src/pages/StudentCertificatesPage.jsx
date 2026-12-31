import React, { useEffect, useState } from 'react';
import {
  Award, CheckCircle2, ChevronLeft, ChevronRight, Clock, FileCheck2, Printer, Send, ShieldAlert, XCircle
} from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import {
  cancelStudentCertificateRequest,
  fetchStudentCertificates,
  submitStudentCertificateRequest
} from '../services/studentPortalApi';
import { OfficialCertificateModal } from '../components/OfficialCertificateModal';

const CERT_TYPES = [
  'Bonafide Certificate',
  'Character Certificate',
  'Fee Paid Certificate',
  'Transfer Certificate (TC)'
];

export function StudentCertificatesPage() {
  const { auth, selectedYearId, currentYear, schoolProfile, notify } = useStudentPortal();
  const [rows, setRows] = useState([]);
  const [feeNoc, setFeeNoc] = useState({ feeClear: true, feePendingAmount: 0, feePaidTotal: 0 });
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState('');
  const [viewCert, setViewCert] = useState(null);

  const [form, setForm] = useState({
    certificateType: 'Bonafide Certificate',
    purpose: '',
    lastAttendedDate: '',
    destinationSchool: '',
    remarks: ''
  });

  async function loadCertificates(fyId = selectedYearId, targetPage = page) {
    if (!auth?.token || !fyId) return;
    setLoading(true);
    try {
      const res = await fetchStudentCertificates({ financialYearId: fyId, page: targetPage, limit: 8 });
      setRows(res.data || []);
      if (res.feeNoc) setFeeNoc(res.feeNoc);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setPage(1);
  }, [selectedYearId]);

  useEffect(() => {
    if (selectedYearId) loadCertificates(selectedYearId, page);
  }, [auth?.token, selectedYearId, page]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedYearId || !form.purpose.trim()) {
      notify('Please enter the purpose for requesting this certificate.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitStudentCertificateRequest({
        financialYearId: selectedYearId,
        ...form
      });
      notify(res.message || 'Certificate request submitted!');
      setForm({
        certificateType: 'Bonafide Certificate',
        purpose: '',
        lastAttendedDate: '',
        destinationSchool: '',
        remarks: ''
      });
      if (page !== 1) setPage(1);
      else await loadCertificates(selectedYearId, 1);
    } catch (err) {
      notify(err.message || 'Failed to submit certificate request.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id) {
    setCancellingId(id);
    try {
      const res = await cancelStudentCertificateRequest(id);
      notify(res.message || 'Request cancelled.');
      const nextPage = rows.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) setPage(nextPage);
      else await loadCertificates(selectedYearId, nextPage);
    } catch (err) {
      notify(err.message || 'Failed to cancel request.');
    } finally {
      setCancellingId('');
    }
  }

  const isTc = form.certificateType === 'Transfer Certificate (TC)';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Certificate / TC Request Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4 text-xs"
      >
        <div>
          <h3 className="text-base font-display font-bold text-stone-900 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-teal-700" />
            Apply for Certificate / TC
          </h3>
          <p className="text-[11px] text-stone-500">
            Requests go directly to School Office &amp; Principal Approvals Desk.
          </p>
        </div>

        {/* Live Fee NOC Status Banner */}
        <div
          className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
            feeNoc.feeClear
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <span className="font-bold flex items-center gap-1.5">
            {feeNoc.feeClear ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 text-amber-700" />
            )}
            Fee NOC Clearance
          </span>
          <strong className="font-mono">
            {feeNoc.feeClear
              ? 'Cleared (₹0 Due)'
              : `₹${Number(feeNoc.feePendingAmount || 0).toLocaleString('en-IN')} Due`}
          </strong>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Certificate Type *</label>
          <select
            value={form.certificateType}
            onChange={(e) => setForm({ ...form, certificateType: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
          >
            {CERT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Purpose / Reason *</label>
          <input
            type="text"
            required
            value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            placeholder={isTc ? 'e.g. Family relocation to Pune' : 'e.g. Passport, Scholarship, Bank KYC'}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        {isTc && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-2xl bg-amber-50/50 border border-amber-200/80">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Last Attended Date</label>
              <input
                type="date"
                value={form.lastAttendedDate}
                onChange={(e) => setForm({ ...form, lastAttendedDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">New / Destination School</label>
              <input
                type="text"
                value={form.destinationSchool}
                onChange={(e) => setForm({ ...form, destinationSchool: e.target.value })}
                placeholder="Optional school name"
                className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200"
              />
            </div>
            {!feeNoc.feeClear && (
              <p className="sm:col-span-2 text-[11px] text-amber-800">
                Note: Transfer Certificate issuance normally requires clearing pending school fee dues first.
              </p>
            )}
          </div>
        )}

        <div>
          <label className="block font-bold text-stone-700 mb-1">Additional Remarks</label>
          <textarea
            rows={2}
            value={form.remarks}
            onChange={(e) => setForm({ ...form, remarks: e.target.value })}
            placeholder="Any note for Principal / Admin Office..."
            className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || currentYear?.isLocked}
          className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5 text-teal-300" />
          {submitting ? 'Submitting Request...' : 'Submit Certificate Request'}
        </button>
      </form>

      {/* Right: Certificate Requests Tracker */}
      <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-display font-bold text-stone-900">
            My Certificate Requests (FY {currentYear?.label})
          </h3>
          <span className="text-xs font-semibold text-stone-500">{pag.total} request(s)</span>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-stone-500">Loading certificate requests...</div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-500">
            No certificate or TC requests submitted yet in FY {currentYear?.label}.
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            {rows.map((item) => (
              <div
                key={item._id}
                className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-800">
                      {item.requestNo}
                    </span>
                    <strong className="text-sm text-stone-900">{item.certificateType}</strong>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 ${
                      item.status === 'Approved & Issued'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : item.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : item.status === 'Under Review'
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {item.status === 'Under Review' && <Clock className="w-3 h-3" />}
                    {item.status}
                  </span>
                </div>

                <div className="text-stone-600">
                  <strong>Purpose:</strong> {item.purpose}
                </div>

                {item.adminRemarks && (
                  <div className="text-[11px] text-stone-500 bg-white px-3 py-1.5 rounded-xl border border-stone-200/70">
                    Office Remarks: <strong>{item.adminRemarks}</strong>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-stone-500">
                  <span>
                    Requested on{' '}
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : '—'}
                    {item.certificateNo ? ` • Cert #: ${item.certificateNo}` : ''}
                  </span>

                  <div className="flex items-center gap-2">
                    {item.status === 'Approved & Issued' && (
                      <button
                        type="button"
                        onClick={() => setViewCert(item)}
                        className="px-3 py-1.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5 text-teal-300" /> View / Print Certificate
                      </button>
                    )}

                    {item.status === 'Pending' && !currentYear?.isLocked && (
                      <button
                        type="button"
                        disabled={cancellingId === item._id}
                        onClick={() => handleCancel(item._id)}
                        className="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3 h-3" />
                        {cancellingId === item._id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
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

      <OfficialCertificateModal
        certificate={viewCert}
        schoolProfile={schoolProfile}
        yearLabel={currentYear?.label}
        onClose={() => setViewCert(null)}
      />
    </div>
  );
}
