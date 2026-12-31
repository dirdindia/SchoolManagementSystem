import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, FileCheck2, Search, Users, XCircle } from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import {
  fetchClassStudents,
  fetchStudentLeaves,
  reviewStudentLeave
} from '../services/staffPortalApi';

export function TeacherLeaveApprovalsView() {
  const { currentYear, selectedYearId, classTeacherSections, notify: onNotify, loadPortalMe: onRefreshSummary } = useStaffPortal();
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  async function loadLeaves() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchStudentLeaves({ financialYearId: selectedYearId, status, page, limit: 10 });
      setRows(res.data || []);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeaves();
  }, [selectedYearId, status, page]);

  async function handleReview(id, nextStatus) {
    try {
      const res = await reviewStudentLeave(id, {
        status: nextStatus,
        remarks: nextStatus === 'Approved' ? 'Approved by Teacher' : 'Declined by Teacher'
      });
      onNotify?.(res.message || `Leave ${nextStatus}`);
      await loadLeaves();
      onRefreshSummary?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to update leave');
    }
  }

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-teal-700" />
            Student Leave Approval Desk (FY {currentYear?.label})
          </h3>
          <p className="text-xs text-stone-500">
            {classTeacherSections?.length
              ? `Assigned Class Teacher: ${classTeacherSections.map((s) => `${s.className}-${s.sectionName}`).join(', ')} • Approving or rejecting notifies the student immediately.`
              : 'Showing leave requests for your assigned Class Teacher section(s).'}
          </p>
        </div>

        <div className="flex bg-stone-100 p-1 rounded-xl text-xs">
          {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
            <button
              type="button"
              key={st}
              onClick={() => {
                setStatus(st);
                setPage(1);
              }}
              className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                status === st ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-stone-500">Loading leave requests...</div>
      ) : rows.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-500">
          No student leave requests found.
        </div>
      ) : (
        <div className="space-y-3 text-xs">
          {rows.map((lv) => (
            <div
              key={lv._id}
              className="p-4 rounded-2xl bg-stone-50/90 border border-stone-200/80 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="font-bold text-stone-900 text-sm">
                  {lv.studentId?.name || 'Student'} ({lv.studentId?.admissionNo || '—'}) &bull;{' '}
                  {lv.classId?.name || 'Class'}-{lv.sectionName}
                </div>
                <div className="text-xs font-semibold text-teal-800">
                  {lv.fromDate} to {lv.toDate} ({lv.leaveType})
                </div>
                <p className="text-xs text-stone-600">{lv.reason}</p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                    lv.status === 'Approved'
                      ? 'bg-teal-50 text-teal-800 border-teal-200'
                      : lv.status === 'Rejected'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {lv.status}
                </span>

                {lv.status === 'Pending' && !currentYear?.isLocked && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleReview(lv._id, 'Approved')}
                      className="px-3 py-1.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(lv._id, 'Rejected')}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}
              </div>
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
  );
}

export function TeacherStudentsDirectoryView() {
  const { currentYear, selectedYearId, classes } = useStaffPortal();
  const [rows, setRows] = useState([]);
  const [classId, setClassId] = useState('All');
  const [sectionName, setSectionName] = useState('All');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setAppliedSearch(search.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!selectedYearId) return;
    setLoading(true);
    fetchClassStudents({
      financialYearId: selectedYearId,
      classId,
      sectionName,
      search: appliedSearch,
      page,
      limit: 12
    })
      .then((res) => {
        setRows(res.data || []);
        setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [selectedYearId, classId, sectionName, appliedSearch, page]);

  const currentClass = classes.find((c) => c._id === classId);
  const sectionOptions = currentClass?.sections?.length
    ? currentClass.sections.map((s) => s.name)
    : ['A', 'B', 'C'];

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-700" />
            Class Students Directory (FY {currentYear?.label})
          </h3>
          <p className="text-xs text-stone-500">Live student profiles, roll numbers &amp; guardian contacts.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, Adm #, Roll #..."
              className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 w-48"
            />
          </div>
          <select
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setSectionName('All');
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
          >
            <option value="All">All Classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={sectionName}
            onChange={(e) => {
              setSectionName(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
          >
            <option value="All">All Sections</option>
            {sectionOptions.map((s) => (
              <option key={s} value={s}>
                Sec {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-stone-500">Loading students...</div>
      ) : rows.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-500">No students match this filter.</div>
      ) : (
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead>
            <tr className="bg-stone-50 text-stone-500 uppercase text-[11px] border-y border-stone-200/80">
              <th className="py-3 px-3">Scholar &amp; Adm No.</th>
              <th className="py-3 px-3">Class &amp; Roll</th>
              <th className="py-3 px-3">House / Blood Grp</th>
              <th className="py-3 px-3">Guardian &amp; Phone</th>
              <th className="py-3 px-3">Commute</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 tabular-nums">
            {rows.map((stu) => (
              <tr key={stu._id} className="hover:bg-stone-50/70">
                <td className="py-3 px-3">
                  <div className="font-bold text-stone-900">{stu.name}</div>
                  <div className="text-[11px] text-stone-500 font-mono">{stu.admissionNo}</div>
                </td>
                <td className="py-3 px-3 font-semibold text-teal-800">
                  {stu.className}-{stu.sectionName} #{stu.rollNo}
                </td>
                <td className="py-3 px-3 text-stone-600">
                  {stu.house || '—'} &bull; {stu.bloodGroup || '—'}
                </td>
                <td className="py-3 px-3">
                  <div className="font-semibold text-stone-800">{stu.guardianName}</div>
                  <div className="text-[11px] text-stone-500 font-mono">{stu.phone}</div>
                </td>
                <td className="py-3 px-3 text-stone-600">{stu.transportMode || 'Self Drop'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pag.totalPages > 1 && (
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
          <span>
            Page {pag.page} of {pag.totalPages} ({pag.total} total)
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
