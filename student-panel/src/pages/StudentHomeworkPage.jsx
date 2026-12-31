import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import { fetchStudentHomework } from '../services/studentPortalApi';

export function StudentHomeworkPage() {
  const { auth, selectedYearId, currentYear, enrollment } = useStudentPortal();
  const [homeworkRows, setHomeworkRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [selectedYearId]);

  useEffect(() => {
    if (!auth?.token) return;
    let cancelled = false;
    setLoading(true);
    fetchStudentHomework({ financialYearId: selectedYearId, page, limit: 10 })
      .then((res) => {
        if (cancelled) return;
        setHomeworkRows(res.data || []);
        setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      })
      .catch(() => {
        if (!cancelled) setHomeworkRows([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [auth?.token, selectedYearId, page]);

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-teal-700" />
          Class Homework &amp; Assignments (FY {currentYear?.label})
        </h3>
        <span className="text-xs font-semibold text-stone-500">{pag.total} assignment(s)</span>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-stone-500">Loading homework...</div>
      ) : homeworkRows.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-500">
          No homework assigned for {enrollment ? `${enrollment.className}-${enrollment.sectionName}` : 'your class'} yet.
        </div>
      ) : (
        <div className="space-y-3 text-xs">
          {homeworkRows.map((hw) => (
            <div
              key={hw._id}
              className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                  {hw.subjectName}
                </span>
                <span className="text-[11px] font-bold text-orange-700">Due: {hw.dueDate}</span>
              </div>
              <div className="text-sm font-bold text-stone-900">{hw.title}</div>
              {hw.description && <p className="text-xs text-stone-600">{hw.description}</p>}
              <div className="text-[10px] text-stone-400">Assigned by {hw.assignedByName}</div>
            </div>
          ))}
        </div>
      )}

      {pag.totalPages > 1 && (
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
          <span>
            Page {pag.page} of {pag.totalPages} ({pag.total} assignments)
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
  );
}
