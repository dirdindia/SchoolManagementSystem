import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserCheck } from 'lucide-react';

export function OnboardTeacherPage({ onOnboardTeacher }) {
  const navigate = useNavigate();
  const [teacherForm, setTeacherForm] = useState({
    name: '', dept: 'Science', subject: '', classes: '9-A, 10-A',
    qualification: 'M.Sc, B.Ed • CTET Qualified', phone: '', email: '',
    experience: '5 Years', policeVerified: 'Verified', pocso: 'Certified'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!teacherForm.name.trim() || !teacherForm.subject.trim()) return;
    onOnboardTeacher?.(teacherForm);
    navigate('/teachers');
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="bento-card p-6 sm:p-8 rounded-[26px] max-w-4xl space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-stone-100">
        <div>
          <h2 className="text-lg font-display font-extrabold text-stone-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-teal-700" /> Onboard New Faculty / Teacher
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Generates Employee Code (`EMP-0XXX`), verifies CTET/Police/POCSO credentials & activates Teacher Panel access.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold shrink-0">
          Faculty Onboarding
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Faculty Full Name *</label>
          <input
            type="text" required value={teacherForm.name}
            onChange={e => setTeacherForm({ ...teacherForm, name: e.target.value })}
            placeholder="e.g. Ms. Kavita Menon"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Department</label>
          <select value={teacherForm.dept} onChange={e => setTeacherForm({ ...teacherForm, dept: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
            <option>Science</option><option>Mathematics</option><option>Computer & AI</option>
            <option>Languages</option><option>Commerce & Humanities</option><option>Sports & PE</option>
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Primary Subject *</label>
          <input
            type="text" required value={teacherForm.subject}
            onChange={e => setTeacherForm({ ...teacherForm, subject: e.target.value })}
            placeholder="e.g. Computer Science & Python"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Assigned Classes & Sections</label>
          <input
            type="text" value={teacherForm.classes}
            onChange={e => setTeacherForm({ ...teacherForm, classes: e.target.value })}
            placeholder="e.g. 9-A, 10-B"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Qualifications & CTET</label>
          <input type="text" value={teacherForm.qualification} onChange={e => setTeacherForm({ ...teacherForm, qualification: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Experience</label>
          <input type="text" value={teacherForm.experience} onChange={e => setTeacherForm({ ...teacherForm, experience: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Mobile Number *</label>
          <input
            type="tel" required value={teacherForm.phone}
            onChange={e => setTeacherForm({ ...teacherForm, phone: e.target.value })}
            placeholder="+91 98XXX-XXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Police Verification</label>
          <select value={teacherForm.policeVerified} onChange={e => setTeacherForm({ ...teacherForm, policeVerified: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
            <option>Verified</option><option>Submitted (Pending)</option>
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">POCSO Child Safety</label>
          <select value={teacherForm.pocso} onChange={e => setTeacherForm({ ...teacherForm, pocso: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
            <option>Certified</option><option>Orientation Scheduled</option>
          </select>
        </div>
      </div>

      <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-stone-500">Auto-syncs to HR Master, Academic Coordinator & Teacher Portal.</span>
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={() => navigate('/teachers')} className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold">
            Cancel
          </button>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold shadow-sm">
            Onboard Teacher & Activate Login
          </button>
        </div>
      </div>
    </motion.form>
  );
}
