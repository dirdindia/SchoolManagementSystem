import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, FileSpreadsheet, ChevronLeft, ChevronRight } from 'lucide-react';
import { useExamPortal } from '../context/ExamPortalContext';
import { fetchExamResults, toggleExamTerm } from '../services/examPortalApi';
import { ReportCardModal } from '../components/ReportCardModal';

export function ResultsReportCardsPage({ mode = 'results' }) {
  const { selectedYearId, activeYear, schoolProfile, terms, classes, loadBootstrap, notify } =
    useExamPortal();

  const [examTermId, setExamTermId] = useState('');
  const [classId, setClassId] = useState('');
  const [sectionName, setSectionName] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [termInfo, setTermInfo] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [previewResult, setPreviewResult] = useState(null);

  useEffect(() => {
    if (!examTermId && terms.length > 0) setExamTermId(terms[0]._id);
  }, [terms, examTermId]);

  const loadResults = () => {
    if (!selectedYearId || !examTermId) return;
    setLoading(true);
    fetchExamResults({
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
    loadResults();
  }, [selectedYearId, examTermId, classId, sectionName, page]);

  const handleTogglePublish = async () => {
    if (!termInfo || activeYear?.isLocked) return;
    try {
      const res = await toggleExamTerm(termInfo._id, {
        isPublished: !termInfo.isPublished
      });
      notify(res.message);
      loadBootstrap();
      loadResults();
    } catch (err) {
      notify(err.message);
    }
  };

  const selectedClass = classes.find((c) => c._id === classId);
  const sections = selectedClass?.sections || [];

  return (
    <div className="space-y-5">
      {/* Control Header */}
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

        {termInfo && (
          <button
            type="button"
            disabled={activeYear?.isLocked}
            onClick={handleTogglePublish}
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              termInfo.isPublished
                ? 'bg-[#0F2A26] border-[#0F2A26] text-white'
                : 'bg-teal-50 border-teal-300 text-teal-900 hover:bg-teal-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {termInfo.isPublished ? 'Results Published (Click to Unpublish)' : 'Publish Results to Portals'}
          </button>
        )}
      </div>

      {/* Results Table */}
      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            {mode === 'report-cards' ? (
              <FileSpreadsheet className="w-4 h-4 text-teal-700" />
            ) : (
              <Award className="w-4 h-4 text-teal-700" />
            )}
            {mode === 'report-cards'
              ? `NEP 360° Holistic Report Cards (${pagination.total})`
              : `Consolidated Term Results (${pagination.total})`}
          </h3>
          <p className="text-xs text-stone-500">
            Click &ldquo;Print Report Card&rdquo; on any candidate to view the official printable marksheet.
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-stone-500">Calculating student results...</div>
        ) : rows.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500">
            No student enrollments found for the selected term &amp; filters.
          </div>
        ) : (
          <div className="overflow-x-auto border border-stone-200 rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-stone-100 text-[10px] uppercase font-bold text-stone-600">
                <tr>
                  <th className="px-4 py-2.5">Class &amp; Roll</th>
                  <th className="px-4 py-2.5">Student</th>
                  <th className="px-4 py-2.5 text-center">Subjects Graded</th>
                  <th className="px-4 py-2.5 text-center">Total / Max</th>
                  <th className="px-4 py-2.5 text-center">% &amp; Grade</th>
                  <th className="px-4 py-2.5 text-center">Result</th>
                  <th className="px-4 py-2.5 text-right">Report Card</th>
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
                      <div className="text-[10px] font-mono text-stone-400">{r.admissionNo}</div>
                    </td>
                    <td className="px-4 py-3 text-center tabular-nums">{r.subjectsCount}</td>
                    <td className="px-4 py-3 text-center font-bold tabular-nums">
                      {r.totalObtained} / {r.totalMax}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-teal-900 tabular-nums">
                      {r.percentage}% ({r.overallGrade})
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          r.resultStatus === 'PASS'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : r.resultStatus === 'COMPARTMENT'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-stone-100 text-stone-500 border-stone-200'
                        }`}
                      >
                        {r.resultStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setPreviewResult(r)}
                        className="px-3 py-1.5 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" /> Print Report Card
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

      <ReportCardModal
        result={previewResult}
        term={termInfo}
        schoolProfile={schoolProfile}
        activeYear={activeYear}
        onClose={() => setPreviewResult(null)}
      />
    </div>
  );
}
