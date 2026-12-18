import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';

export function CalendarHolidaysPage() {
  const { showAlert, confirmAction } = useAlertConfirm();
  const [schoolHolidays, setSchoolHolidays] = useState([]);
  const [holidayFilter, setHolidayFilter] = useState('All');
  const [holidayForm, setHolidayForm] = useState({ date: '', title: '', type: 'Gazetted Holiday', wings: 'Campus Closed' });

  const handlePublishHoliday = (e) => {
    e.preventDefault();
    if (!holidayForm.date.trim() || !holidayForm.title.trim()) return;
    setSchoolHolidays(prev => [
      { id: `HOL-${10 + prev.length}`, ...holidayForm, status: 'Published' },
      ...prev
    ]);
    showAlert(`Added "${holidayForm.title}" to School Holiday Calendar & synced across all panels!`, 'success');
    setHolidayForm({ date: '', title: '', type: 'Gazetted Holiday', wings: 'Campus Closed' });
  };

  const handleRolloverWizard = async () => {
    const ok = await confirmAction({
      title: 'Year-End Promotion & Rollover Preview',
      message: 'Generate promotion batch preview for 3,162 eligible scholars from AY 2026-27 to AY 2027-28? Fee dues carry forward & attendance resets cleanly.',
      confirmText: 'Run Rollover Preview',
      cancelText: 'Cancel'
    });
    if (ok) {
      showAlert('Year-End Promotion Wizard preview ready: 3,162 scholars queued for next class (AY 2027-28)!', 'success');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Active Academic Session</span>
          <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">AY 2026-27</p>
          <span className="text-[11px] font-semibold text-teal-700">Apr 01, 2026 – Mar 31, 2027 • 220 Working Days</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Published Holidays & Events</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{schoolHolidays.length} Dates Synced</p>
          <span className="text-[11px] text-stone-500">Auto-synced to Transport, Library & Timetables</span>
        </div>
        <div className="bento-card p-5 rounded-[24px] flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-stone-500">Attendance & Fee Month Lock</span>
            <p className="text-sm font-bold text-stone-900 mt-1">Apr – Nov 2026 Locked</p>
          </div>
          <button onClick={handleRolloverWizard} className="mt-2 py-2 px-3 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold">
            Run Rollover Preview &rarr;
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handlePublishHoliday} className="lg:col-span-4 bento-card p-6 rounded-[26px] space-y-3.5 h-fit text-xs">
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-teal-700" /> Add Holiday / School Event
          </h3>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Date / Range *</label>
            <input
              required type="text" value={holidayForm.date}
              onChange={e => setHolidayForm({ ...holidayForm, date: e.target.value })}
              placeholder="e.g. 26 Jan 2027"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:bg-white focus:border-teal-500"
            />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Holiday / Event Name *</label>
            <input
              required type="text" value={holidayForm.title}
              onChange={e => setHolidayForm({ ...holidayForm, title: e.target.value })}
              placeholder="e.g. Republic Day Celebration"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:bg-white focus:border-teal-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Category</label>
              <select value={holidayForm.type} onChange={e => setHolidayForm({ ...holidayForm, type: e.target.value })} className="w-full px-2.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none">
                <option value="Gazetted Holiday">Gazetted Holiday</option>
                <option value="Vacation">Vacation Break</option>
                <option value="PTM">PTM Day</option>
                <option value="School Event">School Event</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Applicable Wings</label>
              <input type="text" value={holidayForm.wings} onChange={e => setHolidayForm({ ...holidayForm, wings: e.target.value })} className="w-full px-2.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none" />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold">
            + Publish to School Calendar
          </button>
        </form>

        <div className="lg:col-span-8 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-display font-extrabold text-stone-900">Academic Calendar & Official Holidays (AY 2026-27)</h3>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Gazetted Holiday', 'Vacation', 'PTM', 'School Event'].map(cat => (
                <button
                  key={cat} onClick={() => setHolidayFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                    holidayFilter === cat ? 'bg-[#0F2A26] text-white border-[#0F2A26]' : 'bg-stone-50 text-stone-600 border-stone-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {schoolHolidays
              .filter(h => holidayFilter === 'All' || h.type.includes(holidayFilter))
              .map(h => (
                <div key={h.id} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 font-bold text-teal-800 whitespace-nowrap">
                      {h.date}
                    </span>
                    <div>
                      <strong className="text-stone-900 block">{h.title}</strong>
                      <span className="text-[11px] text-stone-500">{h.wings}</span>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 w-fit ${
                    h.type.includes('Holiday') ? 'bg-orange-50 text-orange-800 border-orange-200' :
                    h.type.includes('Vacation') ? 'bg-teal-50 text-teal-800 border-teal-200' :
                    'bg-white text-stone-700 border-stone-200'
                  }`}>
                    {h.type}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
