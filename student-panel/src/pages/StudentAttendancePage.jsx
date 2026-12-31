import React, { useEffect, useState } from 'react';
import { UserCheck } from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import { fetchStudentAttendance } from '../services/studentPortalApi';

export function StudentAttendancePage() {
  const { auth, selectedYearId, currentYear } = useStudentPortal();
  const [attendanceData, setAttendanceData] = useState(null);

  useEffect(() => {
    if (!auth?.token) return;
    fetchStudentAttendance(selectedYearId)
      .then((data) => setAttendanceData(data))
      .catch(() => {});
  }, [auth?.token, selectedYearId]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs tabular-nums">
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-stone-500">Attendance Rate</span>
          <strong className="block text-xl font-display font-extrabold text-teal-800 mt-0.5">
            {attendanceData?.summary?.totalDays ? `${attendanceData.summary.pct}%` : '—'}
          </strong>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-stone-500">Marked Days</span>
          <strong className="block text-xl font-display font-extrabold text-stone-900 mt-0.5">
            {attendanceData?.summary?.totalDays || 0}
          </strong>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-emerald-700 font-semibold">Present</span>
          <strong className="block text-xl font-display font-extrabold text-emerald-700 mt-0.5">
            {attendanceData?.summary?.present || 0}
          </strong>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-rose-700 font-semibold">Absent</span>
          <strong className="block text-xl font-display font-extrabold text-rose-700 mt-0.5">
            {attendanceData?.summary?.absent || 0}
          </strong>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-amber-700 font-semibold">Late / Leave</span>
          <strong className="block text-xl font-display font-extrabold text-amber-700 mt-0.5">
            {(attendanceData?.summary?.late || 0) + (attendanceData?.summary?.leave || 0)}
          </strong>
        </div>
      </div>

      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-teal-700" />
          Daily Attendance Register (FY {currentYear?.label})
        </h3>
        {(attendanceData?.records || []).length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-500">
            No daily attendance marked by your class teacher in FY {currentYear?.label} yet.
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            {attendanceData.records.map((rec) => (
              <div
                key={rec._id}
                className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-stone-900">{rec.date}</div>
                  <div className="text-[11px] text-stone-500">
                    Marked by {rec.markedByName}
                    {rec.remarks ? ` • ${rec.remarks}` : ''}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    rec.status === 'P'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : rec.status === 'A'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : rec.status === 'LV'
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {rec.status === 'P'
                    ? 'Present'
                    : rec.status === 'A'
                    ? 'Absent'
                    : rec.status === 'LV'
                    ? 'Leave'
                    : 'Late'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
