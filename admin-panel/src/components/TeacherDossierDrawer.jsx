import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Phone, Mail } from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';

export function TeacherDossierDrawer({ selectedTeacher, onClose }) {
  const { showAlert } = useAlertConfirm();

  if (!selectedTeacher) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-950/35 backdrop-blur-xs"
        />
        <motion.div
          initial={{ x: 420 }}
          animate={{ x: 0 }}
          exit={{ x: 420 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="relative w-full max-w-md bg-white h-full z-10 shadow-2xl border-l border-stone-200 p-6 overflow-y-auto flex flex-col justify-between"
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Faculty 360° Profile</span>
              <button onClick={onClose} className="p-1.5 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <img src={selectedTeacher.avatar} alt={selectedTeacher.name} className="w-16 h-16 rounded-2xl object-cover border border-stone-200 shadow-xs" />
              <div>
                <h3 className="text-lg font-display font-bold text-stone-900">{selectedTeacher.name}</h3>
                <p className="text-xs font-medium text-stone-500">{selectedTeacher.id} • {selectedTeacher.dept} Dept</p>
                <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                  {selectedTeacher.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                <span className="text-[10px] text-stone-500 font-semibold block">Experience</span>
                <span className="text-sm font-bold text-stone-900">{selectedTeacher.experience}</span>
              </div>
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                <span className="text-[10px] text-stone-500 font-semibold block">Rating</span>
                <span className="text-sm font-bold text-orange-600">{selectedTeacher.rating}</span>
              </div>
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                <span className="text-[10px] text-stone-500 font-semibold block">Workload</span>
                <span className="text-sm font-bold text-teal-700">{selectedTeacher.workload}</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between gap-2">
                <span className="text-stone-500">Subject & Classes</span>
                <strong className="text-stone-900 text-right">{selectedTeacher.subject} ({selectedTeacher.classes})</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between gap-2">
                <span className="text-stone-500">Qualifications</span>
                <strong className="text-stone-900 text-right">{selectedTeacher.qualification}</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                <span className="text-stone-500 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Today's Check-In</span>
                <strong className="text-teal-700">{selectedTeacher.checkIn}</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                <span className="text-stone-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Phone</span>
                <strong className="text-stone-900">{selectedTeacher.phone}</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                <span className="text-stone-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</span>
                <strong className="text-stone-900">{selectedTeacher.email}</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 flex items-center justify-between">
                <span className="text-teal-800 font-semibold">Compliance</span>
                <strong className="text-teal-900">Police: {selectedTeacher.policeVerified} • POCSO: {selectedTeacher.pocso}</strong>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100 grid grid-cols-2 gap-2.5">
            <button
              onClick={() => { showAlert(`Printed QR Staff ID Badge for ${selectedTeacher.name}!`, 'success'); onClose?.(); }}
              className="py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold"
            >
              Print Staff ID Card
            </button>
            <button
              onClick={() => { showAlert(`Opened weekly timetable for ${selectedTeacher.name}`, 'info'); onClose?.(); }}
              className="py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
            >
              View Timetable
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
