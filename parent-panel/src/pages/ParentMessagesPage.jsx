import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  MessageSquare,
  Send
} from 'lucide-react';
import { useParentPortal } from '../context/ParentPortalContext';
import {
  createParentMessageThread,
  fetchParentMessages,
  replyParentMessageThread
} from '../services/parentPortalApi';

export function ParentMessagesPage() {
  const { auth, selectedYearId, currentYear, student, notify } = useParentPortal();

  const [threads, setThreads] = useState([]);
  const [classTeacherName, setClassTeacherName] = useState('Class Teacher');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [form, setForm] = useState({ subject: '', message: '' });
  const [replyTextById, setReplyTextById] = useState({});
  const [replyingId, setReplyingId] = useState('');

  async function loadMessages() {
    if (!auth?.token || !selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchParentMessages({ financialYearId: selectedYearId, page, limit: 6 });
      setThreads(res.data || []);
      setClassTeacherName(res.classTeacherName || 'Class Teacher');
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch {
      setThreads([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMessages();
  }, [auth?.token, selectedYearId, page]);

  async function handleStartThread(e) {
    e.preventDefault();
    if (!selectedYearId || !form.subject.trim() || !form.message.trim()) {
      notify('Please enter both Subject and Message.');
      return;
    }
    setSending(true);
    try {
      const res = await createParentMessageThread({
        financialYearId: selectedYearId,
        subject: form.subject.trim(),
        message: form.message.trim()
      });
      notify(res.message || 'Message sent to Class Teacher!');
      setForm({ subject: '', message: '' });
      setPage(1);
      await loadMessages();
    } catch (err) {
      notify(err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  }

  async function handleReply(threadId) {
    const txt = String(replyTextById[threadId] || '').trim();
    if (!txt) return;
    setReplyingId(threadId);
    try {
      const res = await replyParentMessageThread(threadId, { message: txt });
      notify(res.message || 'Reply sent!');
      setReplyTextById((prev) => ({ ...prev, [threadId]: '' }));
      await loadMessages();
    } catch (err) {
      notify(err.message || 'Failed to send reply.');
    } finally {
      setReplyingId('');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleStartThread}
        className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4 text-xs"
      >
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-teal-700" />
            Message Class Teacher
          </h3>
          <p className="text-[11px] text-stone-500">
            Student: <strong>{student?.name}</strong> &bull; Assigned Teacher:{' '}
            <strong className="text-teal-800">{classTeacherName}</strong>
          </p>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Topic / Subject *</label>
          <input
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="e.g. Homework Clarification / PTM / Medical Note"
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {['Attendance Query', 'Homework Help', 'PTM Meeting Request', 'Health / Pick-up Note'].map((preset) => (
              <button
                type="button"
                key={preset}
                onClick={() => setForm((prev) => ({ ...prev, subject: preset }))}
                className="px-2 py-0.5 rounded-lg bg-stone-100 hover:bg-teal-50 text-[10px] font-semibold text-stone-600 hover:text-teal-800 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Message *</label>
          <textarea
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Write your message for the Class Teacher..."
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <button
          type="submit"
          disabled={sending || currentYear?.isLocked}
          className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          {currentYear?.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5 text-teal-300" />}
          {sending ? 'Sending...' : `Send to ${classTeacherName}`}
        </button>
      </form>

      <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-display font-extrabold text-stone-900">
            Conversation History ({pag.total})
          </h3>
          <span className="text-[11px] text-stone-500">FY {currentYear?.label}</span>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-stone-500">Loading messages...</div>
        ) : threads.length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-500">
            No conversations started yet for {student?.name} in FY {currentYear?.label}.
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            {threads.map((th) => (
              <div key={th._id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-stone-900">{th.subject}</div>
                    <div className="text-[11px] text-stone-500">
                      With {th.teacherName || 'Class Teacher'}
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
                        msg.senderRole === 'parent'
                          ? 'bg-white border-stone-200 ml-4'
                          : 'bg-teal-50/70 border-teal-200 mr-4'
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

                {!currentYear?.isLocked && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={replyTextById[th._id] || ''}
                      onChange={(e) =>
                        setReplyTextById((prev) => ({ ...prev, [th._id]: e.target.value }))
                      }
                      placeholder="Write a follow-up reply..."
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-stone-200"
                    />
                    <button
                      type="button"
                      disabled={replyingId === th._id || !String(replyTextById[th._id] || '').trim()}
                      onClick={() => handleReply(th._id)}
                      className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold disabled:opacity-40 cursor-pointer"
                    >
                      {replyingId === th._id ? '...' : 'Reply'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {pag.totalPages > 1 && (
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>
              Page {pag.page} of {pag.totalPages}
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
    </div>
  );
}
