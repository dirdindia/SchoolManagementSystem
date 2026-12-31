import React, { useEffect, useState } from 'react';
import { useStudentPortal } from '../context/StudentPortalContext';
import { fetchStudentAcademics } from '../services/studentPortalApi';

export function StudentTimetablePage() {
  const { auth, selectedYearId, currentYear, enrollment, classTeacherName } = useStudentPortal();
  const [academicsData, setAcademicsData] = useState(null);

  useEffect(() => {
    if (!auth?.token) return;
    fetchStudentAcademics(selectedYearId)
      .then((data) => setAcademicsData(data))
      .catch(() => {});
  }, [auth?.token, selectedYearId]);

  const slots = academicsData?.slots || [];
  const days = academicsData?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const entries = academicsData?.entries || [];
  const holidays = academicsData?.holidays || [];

  return (
    <div className="space-y-6">
      <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
        <div>
          <h3 className="text-base font-display font-bold text-stone-900">
            Weekly Class Timetable ({enrollment ? `${enrollment.className}-${enrollment.sectionName}` : '—'})
          </h3>
          <p className="text-xs text-stone-500">
            Class Teacher: <strong>{classTeacherName || academicsData?.classTeacherName || 'Not Assigned'}</strong> &bull; FY {currentYear?.label}
          </p>
        </div>

        {slots.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-500">
            Period bell schedule has not been configured for FY {currentYear?.label} yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs min-w-[760px] border-collapse">
            <thead>
              <tr className="bg-stone-50 text-stone-600 border-y border-stone-200">
                <th className="py-2.5 px-3">Day</th>
                {slots.map((slot) => (
                  <th key={slot.slotNo} className="py-2.5 px-3 text-center">
                    <div className="font-bold text-stone-800">{slot.label}</div>
                    <div className="text-[10px] text-stone-400">
                      {slot.startTime}-{slot.endTime}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {days.map((day) => (
                <tr key={day} className="hover:bg-stone-50/70">
                  <td className="py-3 px-3 font-bold text-stone-900">{day}</td>
                  {slots.map((slot) => {
                    if (slot.isBreak) {
                      return (
                        <td
                          key={`${day}-${slot.slotNo}`}
                          className="py-3 px-2 text-center bg-amber-50/60 text-[10px] font-bold text-amber-800"
                        >
                          Break
                        </td>
                      );
                    }
                    const cell = entries.find((e) => e.day === day && e.slotNo === slot.slotNo);
                    return (
                      <td key={`${day}-${slot.slotNo}`} className="py-2.5 px-2 text-center">
                        {cell ? (
                          <div className="p-2 rounded-xl bg-teal-50/70 border border-teal-200/80">
                            <div className="font-bold text-stone-900">{cell.subjectName}</div>
                            <div className="text-[10px] text-teal-800 truncate">
                              {cell.teacherName || 'TBA'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-stone-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="bento-card p-6 rounded-[26px] space-y-3">
        <h3 className="text-base font-display font-bold text-stone-900">
          School Holiday &amp; Event Calendar (FY {currentYear?.label})
        </h3>
        {holidays.length === 0 ? (
          <p className="text-xs text-stone-500">No holidays added for this Financial Year yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {holidays.map((h) => (
              <div key={h._id} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                <div className="font-bold text-stone-900">{h.title}</div>
                <div className="text-[11px] text-teal-700 font-semibold mt-0.5">{h.date}</div>
                <div className="text-[10px] text-stone-500 mt-1">
                  {h.type} &bull; {h.wings}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
