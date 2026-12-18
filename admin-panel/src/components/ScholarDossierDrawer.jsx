import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Phone, Bus } from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';

const houseColors = {
  Ashoka: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Tagore: 'bg-amber-50 text-amber-800 border-amber-200',
  Raman: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Shivaji: 'bg-rose-50 text-rose-700 border-rose-200'
};

export function ScholarDossierDrawer({ selectedStudent, onClose, feeLedger = [] }) {
  const navigate = useNavigate();
  const { showAlert } = useAlertConfirm();
  const [studentDossierTab, setStudentDossierTab] = useState('overview');

  if (!selectedStudent) return null;

  const extra = {
    ut2Pct: 'N/A',
    rank: 'Pending',
    hallTicket: selectedStudent.fees === 'Paid' ? 'QR Issued' : 'Pending',
    subjects: [],
    libraryIssued: [],
    bloodGroup: 'Not Updated',
    allergy: 'None Reported',
    consent: 'Pending',
    routeDetail: selectedStudent.transport || 'Self Drop'
  };

  const stuFeeRecord = feeLedger.find(
    f => f.studentId === selectedStudent.id || f.student.toLowerCase() === selectedStudent.name.toLowerCase()
  );

  const closeDrawer = () => {
    setStudentDossierTab('overview');
    onClose?.();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDrawer}
          className="fixed inset-0 bg-stone-950/35 backdrop-blur-xs"
        />
        <motion.div
          initial={{ x: 440 }}
          animate={{ x: 0 }}
          exit={{ x: 440 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="relative w-full max-w-md bg-white h-full z-10 shadow-2xl border-l border-stone-200 p-6 overflow-y-auto flex flex-col justify-between"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 block">Scholar 360° Cross-Panel Dossier</span>
                <span className="text-[10px] text-stone-400">Exam, Fees, Library, Transport & Health Unified View</span>
              </div>
              <button onClick={closeDrawer} className="p-1.5 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <img src={selectedStudent.avatar} alt={selectedStudent.name} className="w-16 h-16 rounded-2xl object-cover border border-stone-200 shadow-xs" />
              <div>
                <h3 className="text-lg font-display font-bold text-stone-900">{selectedStudent.name}</h3>
                <p className="text-xs font-medium text-stone-500">{selectedStudent.id} • Class {selectedStudent.grade} (Roll #{selectedStudent.roll})</p>
                <span className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${houseColors[selectedStudent.house] || 'bg-stone-100 text-stone-700'}`}>
                  {selectedStudent.house} House • {selectedStudent.category}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/80">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'academics', label: 'Marks' },
                { id: 'fees-lib', label: 'Fee & Lib' },
                { id: 'health-bus', label: 'Bus & Med' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setStudentDossierTab(tab.id)}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-all ${
                    studentDossierTab === tab.id ? 'bg-[#0F2A26] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {studentDossierTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <span className="text-[10px] text-stone-500 font-semibold block">Attendance</span>
                    <span className="text-sm font-bold text-teal-700">{selectedStudent.attendance}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <span className="text-[10px] text-stone-500 font-semibold block">GPA</span>
                    <span className="text-sm font-bold text-stone-900">{selectedStudent.gpa}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <span className="text-[10px] text-stone-500 font-semibold block">Fee Status</span>
                    <span className={`text-sm font-bold ${selectedStudent.fees === 'Paid' ? 'text-teal-700' : 'text-orange-600'}`}>{selectedStudent.fees}</span>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                    <span className="text-stone-500">Parent / Guardian</span>
                    <strong className="text-stone-900">{selectedStudent.parent}</strong>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                    <span className="text-stone-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Emergency Contact</span>
                    <strong className="text-stone-900">{selectedStudent.phone}</strong>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                    <span className="text-stone-500 flex items-center gap-1.5"><Bus className="w-3.5 h-3.5" /> Commute / Hostel</span>
                    <strong className="text-stone-900">{selectedStudent.transport}</strong>
                  </div>
                </div>
              </div>
            )}

            {studentDossierTab === 'academics' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200">
                    <span className="text-[10px] text-teal-700 font-semibold block">UT-2 Aggregate</span>
                    <strong className="text-base text-teal-900">{extra.ut2Pct}</strong>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200">
                    <span className="text-[10px] text-stone-500 font-semibold block">Class Rank</span>
                    <strong className="text-base text-stone-900">{extra.rank}</strong>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                  <span className="text-stone-500">Exam Admit / Hall Ticket</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    extra.hallTicket.includes('Hold') ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-teal-50 text-teal-700 border border-teal-200'
                  }`}>
                    {extra.hallTicket}
                  </span>
                </div>
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">Subject Breakdown (Exam Cell)</span>
                  {extra.subjects.map(sub => (
                    <div key={sub.sub} className="p-3 rounded-xl bg-white border border-stone-200 flex items-center justify-between">
                      <span className="font-medium text-stone-700">{sub.sub}</span>
                      <strong className="text-teal-700">{sub.score}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {studentDossierTab === 'fees-lib' && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-700">Accounts Fee Status</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      selectedStudent.fees === 'Paid' ? 'bg-teal-50 text-teal-700 border border-teal-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {selectedStudent.fees}
                    </span>
                  </div>
                  {stuFeeRecord ? (
                    <div className="text-[11px] text-stone-600 space-y-1 pt-1 border-t border-stone-200/70">
                      <p>Ref: <strong className="text-stone-900">{stuFeeRecord.id}</strong> • {stuFeeRecord.head}</p>
                      <p>Amount: <strong className="text-stone-900">{stuFeeRecord.amount}</strong> ({stuFeeRecord.mode} • {stuFeeRecord.date})</p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-stone-500">Current Quarter fee ledger synchronized cleanly.</p>
                  )}
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">Central Library Loans</span>
                  {extra.libraryIssued.length === 0 ? (
                    <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 text-teal-800">
                      No pending or overdue library books (NOC Cleared).
                    </div>
                  ) : (
                    extra.libraryIssued.map(bk => (
                      <div key={bk.title} className="p-3 rounded-xl bg-white border border-stone-200 flex items-center justify-between gap-2">
                        <div>
                          <strong className="text-stone-900 block">{bk.title}</strong>
                          <span className="text-stone-500">{bk.due}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                          bk.fine === '₹0' ? 'bg-teal-50 text-teal-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          Fine: {bk.fine}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {studentDossierTab === 'health-bus' && (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-sky-800 block">Transport / Hostel Allocation</span>
                  <strong className="text-stone-900 block">{extra.routeDetail}</strong>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-rose-700 block">Infirmary & Allergy Profile</span>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Blood Group</span>
                    <strong className="text-stone-900">{extra.bloodGroup}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Allergy / Dietary Tag</span>
                    <strong className={extra.allergy.includes('Allergy') ? 'text-rose-700' : 'text-stone-900'}>{extra.allergy}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Medical Consent</span>
                    <strong className="text-teal-700">{extra.consent}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-stone-100 grid grid-cols-2 gap-2.5">
            <button
              onClick={() => { showAlert(`Generated QR Digital ID Card for ${selectedStudent.name}!`, 'success'); closeDrawer(); }}
              className="py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold"
            >
              Print QR ID Card
            </button>
            <button
              onClick={() => { navigate('/fees-payroll'); closeDrawer(); }}
              className="py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
            >
              Open Fee Ledger
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
