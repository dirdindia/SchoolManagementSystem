import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, Lock, UserPlus } from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import { fetchAcademicOverview } from '../services/classesApi';
import { fetchFeeSetup } from '../services/feeSetupApi';
import { createStudentAdmission } from '../services/studentsApi';

export function NewAdmissionPage() {
  const navigate = useNavigate();
  const { showAlert } = useAlertConfirm();
  const { selectedYear, selectedYearId } = useFinancialYear();

  const [classes, setClasses] = useState([]);
  const [houseOptions, setHouseOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [transportSlabs, setTransportSlabs] = useState([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    admissionNo: '',
    name: '',
    classId: '',
    sectionName: '',
    gender: 'Male',
    dob: '',
    bloodGroup: '',
    apaarId: '',
    house: '',
    category: 'General',
    guardianName: '',
    phone: '',
    email: '',
    address: '',
    transportMode: 'Self Drop',
    transportSlabName: ''
  });

  useEffect(() => {
    fetchAcademicOverview()
      .then((data) => {
        const clsList = data.classes || [];
        setClasses(clsList);
        const houseNames = (data.houses || []).map((h) => h.name);
        setHouseOptions(houseNames);
        const cats = data.categories || ['General'];
        setCategoryOptions(cats);

        const firstCls = clsList[0];
        setForm((prev) => ({
          ...prev,
          classId: firstCls?._id || '',
          sectionName: firstCls?.sections?.[0]?.name || '',
          house: houseNames[0] || '',
          category: cats[0] || 'General'
        }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedYearId) return;
    fetchFeeSetup(selectedYearId)
      .then((res) => setTransportSlabs(res.data?.config?.transportSlabs || []))
      .catch(() => setTransportSlabs([]));
  }, [selectedYearId]);

  const currentClass = useMemo(
    () => classes.find((c) => c._id === form.classId) || null,
    [classes, form.classId]
  );

  function handleClassChange(nextClassId) {
    const cls = classes.find((c) => c._id === nextClassId);
    setForm((prev) => ({
      ...prev,
      classId: nextClassId,
      sectionName: cls?.sections?.[0]?.name || ''
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedYearId) {
      showAlert('Please create/select a Financial Year first in Calendar.', 'warning');
      return;
    }
    if (!form.name.trim() || !form.guardianName.trim() || !form.phone.trim()) {
      showAlert('Student name, parent/guardian name, and mobile number are required.', 'warning');
      return;
    }
    if (!form.classId || !form.sectionName) {
      showAlert('Please select both Class and Section.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        financialYearId: selectedYearId,
        admissionNo: form.admissionNo.trim(),
        name: form.name.trim(),
        classId: form.classId,
        sectionName: form.sectionName,
        gender: form.gender,
        dob: form.dob,
        bloodGroup: form.bloodGroup.trim(),
        apaarId: form.apaarId.trim(),
        house: form.house,
        category: form.category || 'General',
        guardianName: form.guardianName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        transportMode: form.transportMode,
        transportSlabName: form.transportMode === 'Self Drop' ? '' : form.transportSlabName
      };

      const res = await createStudentAdmission(payload);
      showAlert(res.message || 'Student admitted successfully!', 'success');
      navigate('/students');
    } catch (err) {
      showAlert(err.message || 'Failed to admit student', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (!selectedYear) {
    return (
      <div className="bento-card p-10 rounded-[26px] text-center space-y-3 max-w-2xl">
        <CalendarDays className="w-8 h-8 text-amber-500 mx-auto" />
        <h2 className="text-base font-display font-extrabold text-stone-900">No Financial Year Configured</h2>
        <p className="text-xs text-stone-500">
          Student admission Financial Year (`e.g. 2026-27`) ke andar save hoti hai. Pehle `/calendar` me Financial Year create karein.
        </p>
        <button
          type="button"
          onClick={() => navigate('/calendar')}
          className="px-4 py-2 rounded-xl bg-[#0F2A26] text-white text-xs font-bold cursor-pointer"
        >
          Go to Calendar &amp; Setup FY &rarr;
        </button>
      </div>
    );
  }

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
            <UserPlus className="w-5 h-5 text-teal-700" /> Direct Student Admission &amp; Enrollment
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Creates permanent Admission No., assigns FY Class/Section/Roll No., and saves to Students Directory.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold shrink-0">
          Session FY {selectedYear.label}
        </span>
      </div>

      {selectedYear.isLocked && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          FY {selectedYear.label} is Locked (Read-Only). Switch to an open FY in the top header or unlock it in `/calendar`.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Student Full Name *</label>
          <input
            type="text"
            required
            disabled={selectedYear.isLocked}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Aarav Sharma"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Class *</label>
          <select
            required
            disabled={selectedYear.isLocked}
            value={form.classId}
            onChange={(e) => handleClassChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          >
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.wing})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Section *</label>
          <select
            required
            disabled={selectedYear.isLocked}
            value={form.sectionName}
            onChange={(e) => setForm({ ...form, sectionName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          >
            {(currentClass?.sections || []).map((sec) => (
              <option key={sec.name} value={sec.name}>
                Section {sec.name} {sec.roomNo ? `(Room ${sec.roomNo})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Admission No. (Auto if Blank)</label>
          <input
            type="text"
            disabled={selectedYear.isLocked}
            value={form.admissionNo}
            onChange={(e) => setForm({ ...form, admissionNo: e.target.value })}
            placeholder="Auto e.g. GIS-26-1001"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Date of Birth</label>
          <input
            type="date"
            disabled={selectedYear.isLocked}
            value={form.dob}
            onChange={(e) => setForm({ ...form, dob: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Gender</label>
          <select
            disabled={selectedYear.isLocked}
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 disabled:opacity-50"
          >
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Parent / Guardian Name *</label>
          <input
            type="text"
            required
            disabled={selectedYear.isLocked}
            value={form.guardianName}
            onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
            placeholder="e.g. Rajesh Sharma"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Parent Mobile / WhatsApp *</label>
          <input
            type="tel"
            required
            disabled={selectedYear.isLocked}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="e.g. 9876543210"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Parent Email (Optional)</label>
          <input
            type="email"
            disabled={selectedYear.isLocked}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="parent@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">School House</label>
          <select
            disabled={selectedYear.isLocked}
            value={form.house}
            onChange={(e) => setForm({ ...form, house: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 disabled:opacity-50"
          >
            <option value="">-- Unassigned --</option>
            {houseOptions.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Admission Category</label>
          <select
            disabled={selectedYear.isLocked}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 disabled:opacity-50"
          >
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Transport / Boarding</label>
          <select
            disabled={selectedYear.isLocked}
            value={form.transportMode}
            onChange={(e) => setForm({ ...form, transportMode: e.target.value, transportSlabName: '' })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 disabled:opacity-50"
          >
            <option value="Self Drop">Self Drop</option>
            <option value="School Bus">School Bus</option>
            <option value="Hostel">Hostel</option>
          </select>
        </div>

        {form.transportMode !== 'Self Drop' && (
          <div>
            <label className="font-semibold text-stone-700 block mb-1.5">
              {form.transportMode === 'Hostel' ? 'Hostel Fee Slab' : 'Bus Route / Zone Slab'}
            </label>
            <select
              disabled={selectedYear.isLocked}
              value={form.transportSlabName}
              onChange={(e) => setForm({ ...form, transportSlabName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 disabled:opacity-50"
            >
              <option value="">-- Select {form.transportMode} Slab --</option>
              {transportSlabs
                .filter((ts) => ts.type === form.transportMode)
                .map((ts) => (
                  <option key={ts.name} value={ts.name}>
                    {ts.name} (₹{Number(ts.annualFee || 0).toLocaleString('en-IN')}/yr)
                  </option>
                ))}
            </select>
          </div>
        )}

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Blood Group (Optional)</label>
          <input
            type="text"
            disabled={selectedYear.isLocked}
            value={form.bloodGroup}
            onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            placeholder="e.g. O+"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">APAAR / ABC ID (Optional)</label>
          <input
            type="text"
            disabled={selectedYear.isLocked}
            value={form.apaarId}
            onChange={(e) => setForm({ ...form, apaarId: e.target.value })}
            placeholder="12-digit APAAR ID"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label className="font-semibold text-stone-700 block mb-1.5">Residential Address (Optional)</label>
          <input
            type="text"
            disabled={selectedYear.isLocked}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="House no, locality, city..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none disabled:opacity-50"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-stone-500">
          Roll number is assigned sequentially inside {currentClass?.name || 'selected class'} - Section {form.sectionName || 'A'}.
        </span>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/students')}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || selectedYear.isLocked}
            className="px-6 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Admitting...' : 'Confirm Admission & Generate ID'}
          </button>
        </div>
      </div>
    </motion.form>
  );
}
