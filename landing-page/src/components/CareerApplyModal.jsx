import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  X, Briefcase, CheckCircle2, Send, UploadCloud, ShieldCheck, Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useSchool } from '../context/SchoolContext';
import { careerRolesCatalog } from '../data/careerRoles';
import { fetchActivePublicOpenings } from '../services/openingsApi';
import { submitCareerApplication } from '../services/applicationsApi';

const STORAGE_KEY = 'gis_career_applications_v1';

export const CareerApplyModal = () => {
  const {
    isCareerModalOpen,
    setIsCareerModalOpen,
    selectedCareerRole,
    setSelectedCareerRole,
    showNotification
  } = useSchool();

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [refId, setRefId] = useState('');
  const [availableRoles, setAvailableRoles] = useState(careerRolesCatalog);
  const [form, setForm] = useState({
    role: selectedCareerRole || 'teacher',
    fullName: '',
    email: '',
    phone: '',
    qualification: '',
    experience: '2 - 5 Years',
    specialization: '',
    expectedCtc: '',
    noticePeriod: 'Immediate / 15 Days',
    resumeLink: '',
    resumeFileName: '',
    coverNote: '',
    consentVerified: true
  });

  useEffect(() => {
    if (!isCareerModalOpen) return;
    fetchActivePublicOpenings()
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setAvailableRoles(rows);
          const hasSelected = rows.some((r) => r.role === (selectedCareerRole || form.role));
          if (!hasSelected) {
            setForm((prev) => ({ ...prev, role: rows[0].role }));
          }
        }
      })
      .catch(() => {
        // Fallback cleanly to catalog
      });
  }, [isCareerModalOpen, selectedCareerRole]);

  useEffect(() => {
    if (selectedCareerRole) {
      setForm((prev) => ({ ...prev, role: selectedCareerRole }));
    }
  }, [selectedCareerRole]);

  const activeRoleMeta =
    availableRoles.find((r) => r.role === form.role) ||
    careerRolesCatalog.find((r) => r.role === form.role) ||
    careerRolesCatalog[0];

  const handleClose = () => {
    setIsCareerModalOpen(false);
    setTimeout(() => {
      setIsSubmitted(false);
    }, 300);
  };

  const handleResumePick = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prev) => ({ ...prev, resumeFileName: file.name }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) return;

    setSubmitError('');
    setSubmitting(true);

    try {
      const res = await submitCareerApplication({
        role: form.role,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        qualification: form.qualification.trim(),
        experience: form.experience,
        specialization: form.specialization.trim(),
        noticePeriod: form.noticePeriod,
        resumeFileName: form.resumeFileName,
        resumeLink: form.resumeLink.trim(),
        coverNote: form.coverNote.trim(),
        consentVerified: Boolean(form.consentVerified)
      });

      const serverRef = res.data.applicationId;
      setRefId(serverRef);
      setIsSubmitted(true);

      confetti({
        particleCount: 100,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#4f46e5', '#f59e0b', '#10b981']
      });
      showNotification(`Application ${serverRef} submitted (Status: Pending Admin Review)!`);
    } catch (err) {
      setSubmitError(err.message || 'Could not submit application. Please check details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isCareerModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={handleClose}
        className="fixed inset-0 bg-slate-900/55 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl z-10 max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-indigo-600 via-amber-500 to-emerald-500" />

        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
          aria-label="Close application modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto p-5 sm:p-7 flex-1">
          {!isSubmitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="pr-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold mb-2">
                  <Briefcase className="w-3.5 h-3.5" /> Careers @ Gurukul International School
                </div>
                <h3 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                  Apply for Institutional & Teaching Roles
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Select an active role opening — our HR desk reviews every application within 48 hours.
                </p>
              </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1.5">Applying For Role *</label>
                <select
                  value={form.role}
                  onChange={(e) => {
                    setForm({ ...form, role: e.target.value });
                    setSelectedCareerRole(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-slate-900 focus:bg-white focus:border-indigo-500 focus:outline-none"
                >
                  {availableRoles.map((item) => (
                    <option key={item.role} value={item.role}>
                      {item.title} — {item.department} {item.openingsCount ? `(${item.openingsCount} Open)` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Applicant Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Ms. Ananya Verma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="applicant@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Mobile / WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98XXX-XXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Total Experience</label>
                <select
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <option>Fresher / 0 - 1 Year</option>
                  <option>1 - 3 Years</option>
                  <option>2 - 5 Years</option>
                  <option>5 - 10 Years</option>
                  <option>10+ Years</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Highest Qualification *</label>
                <input
                  type="text"
                  required
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  placeholder={activeRoleMeta.qualification}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  {form.role === 'teacher' ? 'Teaching Subject / Wing *' : 'Core Skill / Certification'}
                </label>
                <input
                  type="text"
                  required={form.role === 'teacher'}
                  value={form.specialization}
                  onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                  placeholder={
                    form.role === 'teacher'
                      ? 'e.g. Senior Secondary Physics / PRT Maths'
                      : 'e.g. Tally Prime / CBSE LOC / Commercial License'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Notice Period</label>
                <select
                  value={form.noticePeriod}
                  onChange={(e) => setForm({ ...form, noticePeriod: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <option>Immediate / 15 Days</option>
                  <option>30 Days</option>
                  <option>60 Days</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Resume File (PDF / DOCX) or Link</label>
                <label className="w-full px-3.5 py-2 rounded-xl bg-indigo-50/70 hover:bg-indigo-100/70 border border-indigo-200 text-indigo-800 font-semibold flex items-center justify-between gap-2 cursor-pointer">
                  <span className="truncate">{form.resumeFileName || 'Attach CV / Resume PDF'}</span>
                  <UploadCloud className="w-4 h-4 shrink-0" />
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumePick} className="hidden" />
                </label>
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1.5">Why do you want to join Gurukul? (Optional)</label>
                <textarea
                  rows={2}
                  value={form.coverNote}
                  onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
                  placeholder="Share brief highlights of your past school or department achievements..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                required
                checked={form.consentVerified}
                onChange={(e) => setForm({ ...form, consentVerified: e.target.checked })}
                className="mt-0.5 rounded border-slate-300 text-indigo-600"
              />
              <span>
                I consent to mandatory <strong>Police Verification & Child Safety (POCSO)</strong> screening required for all campus appointments.
              </span>
            </label>

            {submitError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {submitError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-60 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        ) : (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
                  <Sparkles className="w-3.5 h-3.5" /> Reference ID: {refId}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
                  Status: Pending Admin Review
                </span>
              </div>
              <h3 className="text-2xl font-display font-extrabold text-slate-900 pt-2">
                Application Sent to Admin Desk!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Thank you <strong>{form.fullName}</strong>! Your request for <strong>{activeRoleMeta.title}</strong> is now in <strong>Pending</strong> status. Admin will schedule your interview / mock test and issue your portal login ID &amp; password upon approval.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 max-w-md mx-auto flex items-center gap-2.5 text-left">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Shortlisted candidates receive demo/interview confirmation via email ({form.email}) & WhatsApp.</span>
            </div>
            <button
              onClick={handleClose}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              Back to Campus Site
            </button>
          </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default CareerApplyModal;
