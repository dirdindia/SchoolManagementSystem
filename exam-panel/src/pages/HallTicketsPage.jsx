import React, { useEffect, useState } from 'react';
import { Ticket, ShieldCheck, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useExamPortal } from '../context/ExamPortalContext';
import { fetchAdmitCards } from '../services/examPortalApi';
import { AdmitCardModal } from '../components/AdmitCardModal';

export function HallTicketsPage() {
  const { selectedYearId, activeYear, schoolProfile, terms, classes, notify } = useExamPortal();

  const [examTermId, setExamTermId] = useState('');
  const [classId, setClassId] = useState('');
  const [sectionName, setSectionName] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [termInfo, setTermInfo] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [previewCard, setPreviewCard] = useState(null);

  useEffect(() => {
    if (!examTermId && terms.length > 0) {
      setExamTermId(terms[0]._id);
    }
  }, [terms, examTermId]);

  const loadCards = () => {
    if (!selectedYearId || !examTermId) return;
    setLoading(true);
    fetchAdmitCards({
      financialYearId: selectedYearId,
      examTermId,
      classId,
      sectionName,
      page,
      limit: 20
    })
      .then((res) => {
        setRows(res.data?.rows || []);
        setTermInfo(res.data?.term || null);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch((err) => notify(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCards();
  }, [selectedYearId, examTermId, classId, sectionName, page]);

  const selectedClass = classes.find((c) => c._id === classId);
  const sections = selectedClass?.sections || [];

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="bento-card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={examTermId}
            onChange={(e) => {
              setExamTermId(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-bold text-stone-900"
          >
            {terms.length === 0 && <option value="">No Exam Terms</option>}
            {terms.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.code})
              </option>
            ))}
          </select>

          <select
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setSectionName('');
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          {sections.length > 0 && (
            <select
              value={sectionName}
              onChange={(e) => {
                setSectionName(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
            >
              <option value="">All Sections</option>
              {sections.map((sec) => (
                <option key={sec.name} value={sec.name}>
                  Section {sec.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="text-[11px] font-bold text-stone-600">
          {termInfo && (
            <span
              className={`px-3 py-1 rounded-full border ${
                termInfo.admitCardReleased
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {termInfo.admitCardReleased
                ? 'Live in Student & Parent Portals'
                : 'Preview Mode (Release from Exam Setup)'}
            </span>
          )}
        </div>
      </div>

      {/* Roster */}
      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-display font-extrabold text-stone-900">
              Student Admit Cards ({pagination.total})
            </h3>
            <p className="text-xs text-stone-500">
              Verify Fee NOC eligibility and print Hall Tickets with datesheet &amp; invigilator sign columns.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-stone-500">Loading students...</div>
        ) : rows.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500">
            No enrolled students found for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto border border-stone-200 rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-stone-100 text-[10px] uppercase font-bold text-stone-600">
                <tr>
                  <th className="px-4 py-2.5">Roll &amp; Class</th>
                  <th className="px-4 py-2.5">Student</th>
                  <th className="px-4 py-2.5">Hall Ticket No.</th>
                  <th className="px-4 py-2.5">Fee NOC</th>
                  <th className="px-4 py-2.5 text-right">Print Hall Ticket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((r) => (
                  <tr key={r.enrollmentId} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3 font-bold text-stone-900">
                      {r.className}-{r.sectionName} (#{r.rollNo})
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-stone-900">{r.studentName}</div>
                      <div className="text-[11px] font-mono text-stone-400">{r.admissionNo}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-stone-700">{r.hallTicketNo}</td>
                    <td className="px-4 py-3">
                      {r.feeCleared ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3" /> Paid / Cleared
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                          <AlertTriangle className="w-3 h-3" /> {r.feeStatus}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setPreviewCard(r)}
                        className="px-3 py-1.5 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Ticket className="w-3.5 h-3.5" /> View / Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs">
            <span className="text-stone-500">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={!pagination.hasPrev}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-xl border border-stone-200 bg-white disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={!pagination.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-xl border border-stone-200 bg-white disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <AdmitCardModal
        card={previewCard}
        term={termInfo}
        schoolProfile={schoolProfile}
        activeYear={activeYear}
        onClose={() => setPreviewCard(null)}
      />
    </div>
  );
}
