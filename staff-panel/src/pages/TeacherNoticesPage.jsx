import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Megaphone } from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import { fetchStaffNotices } from '../services/staffPortalApi';

export function TeacherNoticesPage() {
  const { auth } = useStaffPortal();
  const [notices, setNotices] = useState([]);
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!auth?.token) return;
    let cancelled = false;
    setLoading(true);
    fetchStaffNotices({ page, limit: 10 })
      .then((res) => {
        if (cancelled) return;
        setNotices(res.data || []);
        setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      })
      .catch(() => {
        if (!cancelled) setNotices([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [auth?.token, page]);

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-teal-700" />
          Staff &amp; School Circulars
        </h3>
        <span className="text-xs font-semibold text-stone-500">{pag.total} circular(s)</span>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-stone-500">Loading circulars...</div>
      ) : notices.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-500">No circulars published yet.</div>
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <div key={n._id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-stone-200">
                    {n.circularNo}
                  </span>
                  <h4 className="text-sm font-bold text-stone-900">{n.title}</h4>
                  {n.isUrgent && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                      Urgent
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold text-teal-800">{n.noticeDate}</span>
              </div>
              <p className="text-xs text-stone-600">{n.description}</p>
            </div>
          ))}
        </div>
      )}

      {pag.totalPages > 1 && (
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
          <span>
            Page {pag.page} of {pag.totalPages} ({pag.total} circulars)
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
