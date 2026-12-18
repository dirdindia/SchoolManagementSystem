import React, { useState } from 'react';
import { Calendar, FileText, Upload, Trophy, Utensils } from 'lucide-react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { studentMenuGroups, studentAlerts } from './menuConfig';

export function App() {
  const [activeId, setActiveId] = useState('home');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = studentMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-cyan-700 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Student Learning Desk"
        port={5180}
        accentColor="cyan"
        userName="Aarav Sharma"
        userRole="Class X-A • Roll #12"
        menuGroups={studentMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={studentAlerts}
        quickActionLabel="Download Report Card"
        onQuickAction={() => showToast('Downloading Term-1 Verified Report Card (PDF)...')}
        onNotify={showToast}
      >
        {(activeId === 'home' || activeId === 'timetable' || activeId === 'homework') && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Attendance</span>
                <div className="text-2xl font-bold font-display text-emerald-700 mt-1">96.4%</div>
                <span className="text-[11px] text-slate-500">182 / 188 Days</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">GPA Score</span>
                <div className="text-2xl font-bold font-display text-amber-700 mt-1">3.92 / 4.0</div>
                <span className="text-[11px] text-amber-700">Class Rank: 2nd</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Ashoka House</span>
                <div className="text-2xl font-bold font-display text-indigo-700 mt-1">#1 (1,420 pts)</div>
                <span className="text-[11px] text-slate-500">Robotics Club Member</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Canteen Wallet</span>
                <div className="text-2xl font-bold font-display text-slate-900 mt-1">₹840</div>
                <span className="text-[11px] text-slate-500">Daily Limit: ₹150</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-cyan-700" /> Today's Schedule
                </h3>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Period 1: Mathematics</span>
                    <span className="text-[11px] text-slate-500">Mrs. Meenakshi Raman • Room 204</span>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">Completed</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-cyan-50/70 border border-cyan-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Period 2: Physics Practical Lab</span>
                    <span className="text-[11px] text-slate-500">Dr. Shalini Mukherji • Lab 2</span>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-800 font-bold">In Progress</span>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-600" /> Pending Assignment
                </h3>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-900">Calculus Problem Set 4</span>
                    <span className="text-[10px] text-rose-700 font-bold bg-rose-100 px-2 py-0.5 rounded">Due Tomorrow</span>
                  </div>
                  <button
                    onClick={() => showToast('Assignment PDF uploaded successfully!')}
                    className="w-full py-2.5 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" /> Submit Assignment PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {(activeId === 'clubs' || activeId === 'canteen') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><Trophy className="w-4 h-4 text-amber-500" /> Clubs & Ashoka House</h3>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-sm font-bold text-slate-900">Atal AI & Robotics Club</p>
                <p className="text-xs text-slate-500">Mentor: Dr. Shalini Mukherji • National Finale 18 Dec</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><Utensils className="w-4 h-4 text-emerald-600" /> Today's Healthy Canteen Menu</h3>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Millet Idli Sambar Bowl (₹45)</span>
                <button onClick={() => showToast('Pre-ordered for lunch break via RFID Wallet!')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Pre-Order</button>
              </div>
            </div>
          </div>
        )}

        {!['home', 'timetable', 'homework', 'clubs', 'canteen'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Student Learning Desk"
            rules={[
              'Students view only their own academic, attendance, library & fee records.',
              'Leave requests require parent confirmation in Parent Panel before teacher review.',
              'Discussion forums are moderated for child safety.'
            ]}
            reports={['Term Report Card PDF', 'QR Hall Ticket', 'Attendance Summary', 'Achievement Portfolio']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
