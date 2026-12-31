import React, { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import { fetchStaffTimetable } from '../services/staffPortalApi';

export function TeacherTimetablePage() {
  const { auth, selectedYearId, currentYear } = useStaffPortal();
  const [timetableData, setTimetableData] = useState(null);

  useEffect(() => {
    if (!auth?.token) return;
    fetchStaffTimetable(selectedYearId)
      .then((data) => setTimetableData(data))
      .catch(() => {});
  }, [auth?.token, selectedYearId]);

  const slots = timetableData?.slots || [];
  const days = timetableData?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const myPeriods = timetableData?.myPeriods || [];
  const holidays = timetableData?.holidays || [];

  return (
    <div className="space-y-6">
      <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-teal-700" />
            My Weekly Teaching Timetable (FY {currentYear?.label})
          </h3>
          <p className="text-xs text-stone-500">
            Periods synced from Super Admin Timetable Grid (`/classes`).
          </p>
        </div>

        {slots.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-500">
            Period schedule not configured for FY {currentYear?.label} yet.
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
                    const matching = myPeriods.filter((p) => p.day === day && p.slotNo === slot.slotNo);
                    return (
                      <td key={`${day}-${slot.slotNo}`} className="py-2.5 px-2 text-center">
                        {matching.length > 0 ? (
                          <div className="space-y-1">
                            {matching.map((m, idx) => (
                              <div key={idx} className="p-2 rounded-xl bg-teal-50/80 border border-teal-200">
                                <div className="font-bold text-stone-900">{m.className}-{m.sectionName}</div>
                                <div className="text-[10px] text-teal-800 truncate">{m.subjectName}</div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-stone-300">Free</span>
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
        <h3 className="text-base font-display font-extrabold text-stone-900">
          School Holiday Calendar (FY {currentYear?.label})
        </h3>
        {holidays.length === 0 ? (
          <p className="text-xs text-stone-500">No holidays added yet.</p>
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
