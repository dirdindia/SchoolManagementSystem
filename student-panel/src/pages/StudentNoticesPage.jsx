import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import { fetchStudentNotices } from '../services/studentPortalApi';

export function StudentNoticesPage() {
  const { auth } = useStudentPortal();
  const [notices, setNotices] = useState([]);
  const [noticePage, setNoticePage] = useState(1);
  const [noticePag, setNoticePag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [noticeCategory, setNoticeCategory] = useState('All');

  useEffect(() => {
    if (!auth?.token) return;
    fetchStudentNotices({ page: noticePage, limit: 8, category: noticeCategory })
      .then((res) => {
        setNotices(res.data || []);
        setNoticePag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      })
      .catch(() => {});
  }, [auth?.token, noticePage, noticeCategory]);

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-display font-bold text-stone-900">School Notices &amp; Circulars</h3>
          <p className="text-xs text-stone-500">Official circulars published for students &amp; parents</p>
        </div>
        <select
          value={noticeCategory}
          onChange={(e) => {
            setNoticeCategory(e.target.value);
            setNoticePage(1);
          }}
          className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold"
        >
          {['All', 'General', 'Academic', 'Admissions', 'Events', 'Sports', 'Holiday'].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {notices.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-500">No circulars published yet.</div>
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <div key={n._id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-700">
                    {n.circularNo}
                  </span>
                  <h4 className="text-sm font-bold text-stone-900">{n.title}</h4>
                </div>
                <span className="text-[11px] font-semibold text-teal-800">{n.noticeDate}</span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">{n.description}</p>
              <div className="flex items-center gap-2 text-[10px] text-stone-500 pt-1">
                <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 font-bold">{n.category}</span>
                {n.isUrgent && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">Urgent</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {noticePag.totalPages > 1 && (
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
          <span>
            Page {noticePag.page} of {noticePag.totalPages} ({noticePag.total} notices)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!noticePag.hasPrev}
              onClick={() => setNoticePage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={!noticePag.hasNext}
              onClick={() => setNoticePage((p) => p + 1)}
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
