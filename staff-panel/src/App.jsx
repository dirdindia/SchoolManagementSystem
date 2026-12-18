import React, { useState } from 'react';
import {
  CheckCircle2, Trophy, Monitor, Clock, AlertTriangle, Users
} from 'lucide-react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { staffMenuGroups, staffAlerts } from './menuConfig';
import { mockStudents } from './mockData';

const initialHouses = [
  { id: 'ashoka', name: 'Ashoka House', points: 1420 },
  { id: 'tagore', name: 'Tagore House', points: 1385 },
  { id: 'raman', name: 'Raman House', points: 1340 },
  { id: 'shivaji', name: 'Shivaji House', points: 1295 }
];

const periodOptions = [
  { id: 'P3-COMP', label: 'Period 3: Computer Science & AI Lab (Lab 1 • 10:15 AM)', isComputerLab: true },
  { id: 'P5-PY', label: 'Period 5: Python Practical Batch (Computer Lab 2 • 12:00 PM)', isComputerLab: true },
  { id: 'P2-PHY', label: 'Period 2: Physics Practical (Lab 2 • 09:00 AM)', isComputerLab: false }
];

const statusStyles = {
  P: { label: 'Present', badge: 'bg-emerald-100 text-emerald-800 border-emerald-300', card: 'bg-emerald-50/60 border-emerald-200' },
  A: { label: 'Absent', badge: 'bg-rose-100 text-rose-800 border-rose-300', card: 'bg-rose-50/60 border-rose-200' },
  L: { label: 'Late', badge: 'bg-amber-100 text-amber-800 border-amber-300', card: 'bg-amber-50/60 border-amber-200' },
  LV: { label: 'Leave', badge: 'bg-indigo-100 text-indigo-800 border-indigo-300', card: 'bg-indigo-50/60 border-indigo-200' }
};

export function App() {
  const [activeId, setActiveId] = useState('attendance');
  const [attendanceMode, setAttendanceMode] = useState('daily'); // 'daily' | 'period'
  const [selectedClass, setSelectedClass] = useState('Class 10-A (Room 204)');
  const [selectedPeriod, setSelectedPeriod] = useState(periodOptions[0].id);
  const [houses, setHouses] = useState(initialHouses);
  const [selfCheckedIn, setSelfCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const [dailyAttendance, setDailyAttendance] = useState(
    mockStudents.reduce((acc, s) => ({ ...acc, [s.id]: 'P' }), {})
  );
  const [periodAttendance, setPeriodAttendance] = useState(
    mockStudents.reduce((acc, s) => ({ ...acc, [s.id]: 'P' }), {})
  );

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = staffMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const activeMap = attendanceMode === 'daily' ? dailyAttendance : periodAttendance;
  const setActiveMap = attendanceMode === 'daily' ? setDailyAttendance : setPeriodAttendance;
  const currentPeriodObj = periodOptions.find(p => p.id === selectedPeriod) || periodOptions[0];

  const setStudentStatus = (id, status) => {
    setActiveMap(prev => ({ ...prev, [id]: status }));
  };

  const markAllPresent = () => {
    setActiveMap(mockStudents.reduce((acc, s) => ({ ...acc, [s.id]: 'P' }), {}));
    showToast(`All ${mockStudents.length} students marked Present!`);
  };

  const counts = mockStudents.reduce(
    (acc, s) => {
      const st = activeMap[s.id] || 'P';
      acc[st] = (acc[st] || 0) + 1;
      return acc;
    },
    { P: 0, A: 0, L: 0, LV: 0 }
  );

  const bunkCount = attendanceMode === 'period'
    ? mockStudents.filter(s => dailyAttendance[s.id] === 'P' && periodAttendance[s.id] === 'A').length
    : 0;

  const handleSubmitAttendance = () => {
    if (attendanceMode === 'daily') {
      showToast(`1st Period Daily Attendance saved for ${selectedClass}! ${counts.A > 0 ? `Absent SMS sent for ${counts.A} student(s).` : '100% Present.'}`);
    } else {
      showToast(`${currentPeriodObj.label.split(' (')[0]} Attendance saved! ${bunkCount > 0 ? `⚠️ ${bunkCount} Morning-Present / Lab-Absent mismatch alert raised!` : 'All attendees synced.'}`);
    }
  };

  const awardHouse = (id, pts) => {
    setHouses(prev => prev.map(h => (h.id === id ? { ...h, points: h.points + pts } : h)));
    showToast(`+${pts} merit points credited & synced to Student Leaderboard!`);
  };

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Teacher & Class Teacher"
        port={5178}
        accentColor="emerald"
        userName="Dr. Shalini M."
        userRole="Faculty / Class X-A"
        menuGroups={staffMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={staffAlerts}
        quickActionLabel="Broadcast Homework"
        onQuickAction={() => showToast(`Broadcasting homework assignment to ${selectedClass}...`)}
        onNotify={showToast}
      >
        {(activeId === 'dashboard' || activeId === 'attendance') && (
          <div className="space-y-5">
            {/* Non-Biometric Teacher Self Check-In Strip */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs">
                <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold text-slate-900">My Daily Teacher Check-In (Portal Attendance): </span>
                  <span className="text-slate-600">
                    {selfCheckedIn ? `Checked in today at ${checkInTime} (Synced with HR Register)` : 'Not checked in yet for today'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  setSelfCheckedIn(true);
                  setCheckInTime(t);
                  showToast(`Morning Teacher Attendance marked at ${t} & synced to HR Panel!`);
                }}
                disabled={selfCheckedIn}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${
                  selfCheckedIn
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                }`}
              >
                {selfCheckedIn ? `Checked In (${checkInTime})` : 'Mark My Morning Check-In'}
              </button>
            </div>

            {/* Mode Switcher Bar */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-display font-extrabold text-slate-900">
                    Smart Attendance Marker (Daily + Computer Lab Period)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Use <strong>1st Period Daily</strong> for morning roll call, or switch to <strong>Period-wise / Computer Lab</strong> when students enter lab classes.
                  </p>
                </div>

                {/* Toggle Buttons */}
                <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl shrink-0">
                  <button
                    onClick={() => setAttendanceMode('daily')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      attendanceMode === 'daily' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" /> 1st Period (Daily Roll Call)
                  </button>
                  <button
                    onClick={() => setAttendanceMode('period')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      attendanceMode === 'period' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" /> Computer Lab / Period-wise
                  </button>
                </div>
              </div>

              {/* Controls Row */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                  >
                    <option value="Class 10-A (Room 204)">Class 10-A (Room 204)</option>
                    <option value="Class 11-A (Science)">Class 11-A (Science)</option>
                    <option value="Class 12-Science">Class 12-Science</option>
                  </select>

                  {attendanceMode === 'period' && (
                    <select
                      value={selectedPeriod}
                      onChange={(e) => setSelectedPeriod(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-900"
                    >
                      {periodOptions.map(po => (
                        <option key={po.id} value={po.id}>{po.label}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={markAllPresent}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    Mark All Present
                  </button>
                  <button
                    onClick={handleSubmitAttendance}
                    className={`px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-sm ${
                      attendanceMode === 'daily' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Submit {attendanceMode === 'daily' ? 'Daily Roll Call' : 'Lab Attendance'}
                  </button>
                </div>
              </div>

              {/* Live Stats Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">Present: {counts.P}</span>
                  <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold">Absent: {counts.A}</span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold">Late: {counts.L}</span>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 font-bold">Leave: {counts.LV}</span>
                  {bunkCount > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-bold inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> {bunkCount} Lab Bunk / Mismatch
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-emerald-600" /> Edit Window Open (Till 10:30 AM)
                </span>
              </div>
            </div>

            {/* Student Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {mockStudents.map((stu, idx) => {
                const status = activeMap[stu.id] || 'P';
                const st = statusStyles[status];
                const isBunkMismatch = attendanceMode === 'period' && dailyAttendance[stu.id] === 'P' && status === 'A';

                return (
                  <div key={stu.id} className={`p-4 rounded-2xl border transition-all space-y-3 bg-white ${st.card}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <img src={stu.avatar} alt={stu.name} className="w-10 h-10 rounded-full object-cover border border-white shadow-xs" />
                        <div>
                          <div className="text-xs font-extrabold text-slate-900">{stu.name}</div>
                          <div className="text-[10px] text-slate-500">
                            Roll #{stu.roll} • {stu.grade}
                            {attendanceMode === 'period' && currentPeriodObj.isComputerLab && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold">
                                PC-{String(idx + 1).padStart(2, '0')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${st.badge}`}>
                        {st.label}
                      </span>
                    </div>

                    {isBunkMismatch && (
                      <div className="px-2.5 py-1.5 rounded-xl bg-rose-100/90 border border-rose-300 text-[10px] font-bold text-rose-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Present in 1st Period Morning, Absent in Lab!</span>
                      </div>
                    )}

                    {/* Status Buttons: P / A / Late / Leave */}
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { key: 'P', label: 'Present' },
                        { key: 'A', label: 'Absent' },
                        { key: 'L', label: 'Late' },
                        { key: 'LV', label: 'Leave' }
                      ].map(opt => (
                        <button
                          key={opt.key}
                          onClick={() => setStudentStatus(stu.id, opt.key)}
                          className={`py-1.5 rounded-lg text-[11px] font-bold border transition-all ${
                            status === opt.key
                              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeId === 'houses' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {houses.map(h => (
              <div key={h.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900">{h.name}</span>
                  <Trophy className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-display font-black text-indigo-700">{h.points} pts</p>
                <button onClick={() => awardHouse(h.id, 10)} className="w-full py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">
                  +10 Merit Points
                </button>
              </div>
            ))}
          </div>
        )}

        {!['dashboard', 'attendance', 'houses'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Teacher & Class Teacher"
            rules={[
              'Teachers see only students in their assigned classes; parent income/fee concessions are masked.',
              'Attendance edits beyond the daily edit window require Coordinator approval.',
              'Period-wise Computer Lab absence triggers mismatch alert if marked Present in 1st period.'
            ]}
            reports={['Class Attendance Register', 'Computer Lab Log Sheet', 'Subject Marks Analysis', 'PTM Meeting Log']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
