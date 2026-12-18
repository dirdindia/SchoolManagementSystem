import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import { fetchAcademicOverview } from '../services/classesApi';

export function NewAdmissionPage({ onAdmitStudent }) {
  const navigate = useNavigate();
  const [gradeOptions, setGradeOptions] = useState([]);
  const [houseOptions, setHouseOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);

  const [admissionForm, setAdmissionForm] = useState({
    name: '', grade: '', gender: 'Male', dob: '2014-05-12',
    house: '', category: '', parent: '', phone: '',
    transport: 'Self Drop', fees: 'Paid'
  });

  useEffect(() => {
    fetchAcademicOverview()
      .then((data) => {
        const list = [];
        for (const cls of data.classes || []) {
          for (const sec of cls.sections || []) {
            list.push(`${cls.name}-${sec.name}`);
          }
        }
        setGradeOptions(list);
        const houseNames = (data.houses || []).map((h) => h.name);
        setHouseOptions(houseNames);
        const cats = data.categories || [];
        setCategoryOptions(cats);

        setAdmissionForm((prev) => ({
          ...prev,
          grade: list[0] || '',
          house: houseNames[0] || '',
          category: cats[0] || ''
        }));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!admissionForm.name.trim() || !admissionForm.parent.trim()) return;
    onAdmitStudent?.(admissionForm);
    navigate('/students');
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
            <UserPlus className="w-5 h-5 text-teal-700" /> Direct Student Admission & Onboarding
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Creates permanent Admission No. (`GIS-26-XXXX`), allocates Class, Section & House, and activates Parent/Student login.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold shrink-0">
          Session 2026-27
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Student Full Name *</label>
          <input
            type="text" required value={admissionForm.name}
            onChange={e => setAdmissionForm({ ...admissionForm, name: e.target.value })}
            placeholder="e.g. Vivaan Malhotra"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Class & Section *</label>
          <select
            value={admissionForm.grade}
            onChange={e => setAdmissionForm({ ...admissionForm, grade: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          >
            {gradeOptions.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Date of Birth</label>
          <input
            type="date" value={admissionForm.dob}
            onChange={e => setAdmissionForm({ ...admissionForm, dob: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Gender</label>
          <select value={admissionForm.gender} onChange={e => setAdmissionForm({ ...admissionForm, gender: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">School House</label>
          <select value={admissionForm.house} onChange={e => setAdmissionForm({ ...admissionForm, house: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
            {houseOptions.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Admission Category</label>
          <select value={admissionForm.category} onChange={e => setAdmissionForm({ ...admissionForm, category: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
            {categoryOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Parent / Guardian Name *</label>
          <input
            type="text" required value={admissionForm.parent}
            onChange={e => setAdmissionForm({ ...admissionForm, parent: e.target.value })}
            placeholder="e.g. Sanjay Malhotra"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Parent Mobile / WhatsApp *</label>
          <input
            type="tel" required value={admissionForm.phone}
            onChange={e => setAdmissionForm({ ...admissionForm, phone: e.target.value })}
            placeholder="+91 98XXX-XXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Transport / Boarding</label>
          <select value={admissionForm.transport} onChange={e => setAdmissionForm({ ...admissionForm, transport: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
            <option>Self Drop</option><option>Bus-01 (GK-II)</option><option>Bus-04 (Civil Lines)</option>
            <option>Bus-09 (Vasant Kunj)</option><option>Hostel Block A</option>
          </select>
        </div>
      </div>

      {/* Student & Parent Portal Auto-Provisioning Preview */}
      <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200/80 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 block">Student Portal Auto-Login</span>
          <span className="text-stone-700 font-medium">
            Login ID: <strong className="text-stone-900">GIS-26-XXXX</strong> • Initial PIN from DOB (<code className="bg-white px-1 rounded border">{admissionForm.dob.replace(/-/g, '')}</code>)
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 block">Parent Portal Auto-Login</span>
          <span className="text-stone-700 font-medium">
            Guardian: <strong className="text-stone-900">{admissionForm.phone.trim() || '+91 Mobile OTP'}</strong> • Auto-linked to Scholar Fee & Bus Alerts
          </span>
        </div>
      </div>

      <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-stone-500">Auto-syncs student record to Accounts, Teacher Roll Call & Student/Parent Portals.</span>
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={() => navigate('/students')} className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold">
            Cancel
          </button>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold shadow-sm">
            Confirm Admission & Generate ID
          </button>
        </div>
      </div>
    </motion.form>
  );
}
