import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  MessageSquare,
  Search,
  Send
} from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import {
  fetchStaffParentMessages,
  replyStaffParentMessage
} from '../services/staffPortalApi';

export function TeacherParentMessagesPage() {
  const { currentYear, selectedYearId, notify } = useStaffPortal();

  const [threads, setThreads] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  const [replyById, setReplyById] = useState({});
  const [sendingId, setSendingId] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setAppliedSearch(search.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  async function loadThreads() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchStaffParentMessages({
        financialYearId: selectedYearId,
        status: statusFilter,
        search: appliedSearch,
        page,
        limit: 8
      });
      setThreads(res.data || []);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch {
      setThreads([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadThreads();
  }, [selectedYearId, statusFilter, appliedSearch, page]);

  async function handleReply(threadId, markResolved = false) {
    const txt = String(replyById[threadId] || '').trim() || (markResolved ? 'Query resolved by Class Teacher.' : '');
    if (!txt) return;
    setSendingId(threadId);
    try {
      const res = await replyStaffParentMessage(threadId, { message: txt, markResolved });
      notify?.(res.message || 'Reply sent to Parent Portal!');
      setReplyById((prev) => ({ ...prev, [threadId]: '' }));
      await loadThreads();
    } catch (err) {
      notify?.(err.message || 'Failed to send reply.');
    } finally {
      setSendingId('');
    }
  }

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-teal-700" />
            Parent Messages &amp; Queries (FY {currentYear?.label})
          </h2>
          <p className="text-xs text-stone-500">
            Respond directly to guardians of students in your assigned Class Teacher sections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Student, parent, topic..."
              className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:border-teal-600"
            />
          </div>

          <div className="flex bg-stone-100 p-1 rounded-xl">
            {['All', 'Open', 'Replied', 'Resolved'].map((st) => (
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
        <div className="py-12 text-center text-xs text-stone-500">Loading parent messages...</div>
      ) : threads.length === 0 ? (
        <div className="py-12 text-center text-xs text-stone-500">
          No parent message threads found for the selected filter.
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          {threads.map((th) => (
            <div key={th._id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-sm text-stone-900">
                    {th.subject} &bull; {th.studentName} ({th.className}-{th.sectionName})
                  </div>
                  <div className="text-[11px] text-stone-500">
                    Guardian: {th.guardianName} {th.parentPhone ? `• ${th.parentPhone}` : ''} &bull; Adm:{' '}
                    {th.admissionNo}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    th.status === 'Resolved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : th.status === 'Replied'
                      ? 'bg-teal-50 text-teal-800 border-teal-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {th.status}
                </span>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {(th.messages || []).map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border ${
                      msg.senderRole === 'teacher'
                        ? 'bg-teal-50/70 border-teal-200 ml-4'
                        : 'bg-white border-stone-200 mr-4'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold text-stone-500 mb-0.5">
                      <span>
                        {msg.senderName} ({msg.senderRole === 'parent' ? 'Parent' : 'Teacher'})
                      </span>
                      <span>
                        {msg.sentAt
                          ? new Date(msg.sentAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : ''}
                      </span>
                    </div>
                    <p className="text-stone-800">{msg.text}</p>
                  </div>
                ))}
              </div>

              {!currentYear?.isLocked ? (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={replyById[th._id] || ''}
                    onChange={(e) => setReplyById((prev) => ({ ...prev, [th._id]: e.target.value }))}
                    placeholder="Type reply to Parent Portal..."
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-white border border-stone-200"
                  />
                  <button
                    type="button"
                    disabled={sendingId === th._id || !String(replyById[th._id] || '').trim()}
                    onClick={() => handleReply(th._id, false)}
                    className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-teal-300" />
                    Reply
                  </button>
                  {th.status !== 'Resolved' && (
                    <button
                      type="button"
                      disabled={sendingId === th._id}
                      onClick={() => handleReply(th._id, true)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Resolved
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-[11px] text-amber-800 inline-flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Session locked
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pag.totalPages > 1 && (
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
          <span>
            Page {pag.page} of {pag.totalPages} ({pag.total} threads)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!pag.hasPrev}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-xl border border-stone-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!pag.hasNext}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded-xl border border-stone-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
