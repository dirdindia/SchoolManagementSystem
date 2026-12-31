import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BadgeCheck, Printer, ShieldCheck } from 'lucide-react';
import { ROLE_CATALOG_MAP } from '../data/staffRoles';
import { fetchSchoolProfile } from '../services/schoolProfileApi';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST'
  );
}

const DOSSIER_TABS = [
  { id: 'overview', label: 'Personal' },
  { id: 'education', label: 'Education' },
  { id: 'address', label: 'Address' },
  { id: 'account', label: 'Bank & KYC' }
];

function InfoRow({ label, value }) {
  return (
    <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between gap-2">
      <span className="text-stone-500 shrink-0">{label}</span>
      <strong className="text-stone-900 text-right break-words">{value || 'Not Updated'}</strong>
    </div>
  );
}

export function TeacherDossierDrawer({ selectedTeacher, onClose }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [schoolProfile, setSchoolProfile] = useState(null);

  useEffect(() => {
    setActiveTab('overview');
    setIdCardOpen(false);
  }, [selectedTeacher?._id]);

  useEffect(() => {
    if (!idCardOpen || schoolProfile) return;
    fetchSchoolProfile()
      .then((data) => setSchoolProfile(data || {}))
      .catch(() => setSchoolProfile({}));
  }, [idCardOpen, schoolProfile]);

  if (!selectedTeacher) return null;

  const t = selectedTeacher;
  const roleLabel = ROLE_CATALOG_MAP[t.role]?.panelName || t.role || 'Staff';
  const empCode = t.empCode || t.id || 'STAFF';

  const closeDrawer = () => {
    setIdCardOpen(false);
    setActiveTab('overview');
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
          initial={{ x: 460 }}
          animate={{ x: 0 }}
          exit={{ x: 460 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="relative w-full max-w-lg bg-white h-full z-10 shadow-2xl border-l border-stone-200 p-6 overflow-y-auto flex flex-col justify-between"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 block">
                  Staff &amp; Faculty 360° Dossier
                </span>
                <span className="text-[10px] text-stone-400">
                  Personal, Qualifications, Address, Payroll &amp; KYC Unified View
                </span>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="p-1.5 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              {t.avatar ? (
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-stone-200 shadow-xs shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 font-display font-extrabold text-xl flex items-center justify-center shrink-0">
                  {getInitials(t.name)}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-lg font-display font-bold text-stone-900 truncate">{t.name}</h3>
                <p className="text-xs font-medium text-stone-500 truncate">
                  {empCode} &bull; {t.dept} {t.designation ? `• ${t.designation}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                    {roleLabel}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      t.isActive === false
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {t.isActive === false ? 'Suspended' : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/80">
              {DOSSIER_TABS.map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#0F2A26] text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-2.5 text-xs">
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <span className="text-[10px] text-stone-500 font-semibold block">Experience</span>
                    <span className="text-xs font-bold text-stone-900">{t.experience || '—'}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <span className="text-[10px] text-stone-500 font-semibold block">Blood Grp</span>
                    <span className="text-xs font-bold text-rose-700">{t.bloodGroup || '—'}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <span className="text-[10px] text-stone-500 font-semibold block">Joined</span>
                    <span className="text-xs font-bold text-teal-700">{t.joiningDate || '—'}</span>
                  </div>
                </div>

                <InfoRow label="Official Email" value={t.email} />
                <InfoRow label="Primary Mobile" value={t.phone} />
                <InfoRow label="Alternate / WhatsApp" value={t.alternatePhone} />
                <InfoRow label="Date of Birth" value={t.dateOfBirth} />
                <InfoRow label="Gender / Marital Status" value={[t.gender, t.maritalStatus].filter(Boolean).join(' • ')} />
                <InfoRow label="Nationality" value={t.nationality || 'Indian'} />
                <InfoRow label="Father / Spouse Name" value={t.guardianOrSpouseName} />
                {t.bio && (
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/70">
                    <span className="text-stone-500 block mb-0.5">About / Teaching Bio</span>
                    <strong className="text-stone-900 font-medium">{t.bio}</strong>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-2.5 text-xs">
                <InfoRow label="Primary Subject" value={t.subject} />
                <InfoRow label="Classes Handled" value={t.classes} />
                <InfoRow label="Highest Qualification" value={t.qualification} />
                <InfoRow label="Specialization / Major" value={t.specialization} />
                <InfoRow label="University / Board" value={t.universityName} />
                <InfoRow label="Passing Year / Grade" value={[t.passingYear, t.gradeOrPercentage].filter(Boolean).join(' • ')} />
                <InfoRow label="Professional Degree" value={t.teachingCertificateType} />
                <InfoRow
                  label="CTET / TET Qualified"
                  value={t.ctetRollNo ? `${t.ctetQualified || 'Yes'} (${t.ctetRollNo})` : t.ctetQualified}
                />
                <InfoRow label="Previous Institution" value={t.previousSchool} />
                <InfoRow label="Languages Known" value={t.languagesKnown} />
              </div>
            )}

            {activeTab === 'address' && (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-stone-500 block">
                    Residential Addresses
                  </span>
                  <div>
                    <span className="text-stone-500 block">Present Address</span>
                    <strong className="text-stone-900">
                      {[t.address, t.currentCity, t.currentState, t.currentPin].filter(Boolean).join(', ') || 'Not Updated'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-stone-500 block">Permanent Address</span>
                    <strong className="text-stone-900">{t.permanentAddress || 'Not Updated'}</strong>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-amber-800 block">
                    Emergency Contact
                  </span>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Contact Person</span>
                    <strong className="text-stone-900">
                      {t.emergencyContactName || '—'} {t.emergencyRelation ? `(${t.emergencyRelation})` : ''}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Emergency Phone</span>
                    <strong className="text-stone-900 font-mono">{t.emergencyContact || 'Not Updated'}</strong>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'account' && (
              <div className="space-y-2.5 text-xs">
                <InfoRow label="Monthly Gross Salary" value={t.salaryGross} />
                <InfoRow label="Account Holder" value={t.bankAccountHolder} />
                <InfoRow label="Bank & Branch" value={[t.bankName, t.bankBranch].filter(Boolean).join(' • ')} />
                <InfoRow
                  label="Account Number"
                  value={t.bankAccountNumber || (t.bankLast4 ? `XXXX-XXXX-${t.bankLast4}` : '')}
                />
                <InfoRow label="IFSC & Account Type" value={[t.ifscCode, t.bankAccountType].filter(Boolean).join(' • ')} />
                <InfoRow label="PAN Number" value={t.panNumber} />
                <InfoRow label="Aadhaar Last 4" value={t.aadhaarLast4 ? `XXXX-XXXX-${t.aadhaarLast4}` : ''} />
                <InfoRow label="EPF / UAN Number" value={t.uanNumber} />
                <InfoRow label="ESIC Number" value={t.esiNumber} />

                <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 flex items-center justify-between gap-2">
                  <span className="text-teal-800 font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Compliance
                  </span>
                  <strong className="text-teal-900 text-right">
                    Police: {t.policeVerified || 'Verified'} &bull; POCSO: {t.pocso || 'Certified'}
                  </strong>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-stone-100 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIdCardOpen(true)}
              className="py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <BadgeCheck className="w-3.5 h-3.5 text-teal-300" />
              Staff ID Card
            </button>
            <button
              type="button"
              onClick={() => {
                navigate('/fees-payroll');
                closeDrawer();
              }}
              className="py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold cursor-pointer"
            >
              Open Payroll Desk
            </button>
          </div>
        </motion.div>

        {idCardOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs">
            <style>{`
              @media print {
                body * { visibility: hidden !important; }
                #staff-id-card-printable, #staff-id-card-printable * { visibility: visible !important; }
                #staff-id-card-printable {
                  position: fixed !important;
                  left: 50% !important;
                  top: 50% !important;
                  transform: translate(-50%, -50%) !important;
                  box-shadow: none !important;
                }
              }
            `}</style>
            <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 max-w-sm w-full p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-display font-extrabold text-stone-900">Faculty / Staff ID Card</h4>
                  <p className="text-[11px] text-stone-500">{empCode} &bull; {t.dept}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIdCardOpen(false)}
                  className="p-1.5 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                id="staff-id-card-printable"
                className="mx-auto w-[300px] rounded-2xl overflow-hidden border border-stone-300 shadow-lg bg-white text-stone-900"
              >
                <div className="bg-[#0F2A26] text-white px-4 py-3.5 text-center">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-amber-300 font-bold">
                    Official Faculty &amp; Staff Card
                  </div>
                  <div className="text-sm font-display font-extrabold leading-tight mt-0.5">
                    {schoolProfile?.name || 'School ERP Campus'}
                  </div>
                  <div className="text-[10px] text-teal-200/90 mt-0.5 truncate">
                    {[schoolProfile?.city, schoolProfile?.state].filter(Boolean).join(', ') || 'Academic & Operations'}
                  </div>
                </div>

                <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-1 flex items-center justify-between text-[10px] font-bold text-amber-900">
                  <span>EMP ID: {empCode}</span>
                  <span>{t.dept}</span>
                </div>

                <div className="p-4 flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-2xl bg-teal-50 border-2 border-[#0F2A26]/20 text-[#0F2A26] font-display font-extrabold text-2xl flex items-center justify-center">
                    {getInitials(t.name)}
                  </div>
                  <h5 className="text-base font-display font-extrabold text-stone-900 mt-2.5 leading-tight">
                    {t.name}
                  </h5>
                  <p className="text-xs font-bold text-teal-800 mt-0.5">
                    {t.designation || t.subject || roleLabel}
                  </p>

                  <div className="w-full mt-3.5 pt-3 border-t border-stone-200 text-left space-y-1.5 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500">Mobile</span>
                      <strong className="text-stone-900 font-mono">{t.phone || '—'}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500">Blood Group</span>
                      <strong className="text-stone-900">{t.bloodGroup || '—'}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500">Emergency</span>
                      <strong className="text-stone-900 font-mono">{t.emergencyContact || '—'}</strong>
                    </div>
                  </div>
                </div>

                <div className="bg-stone-50 border-t border-stone-200 px-4 py-2 flex items-center justify-between text-[9px] text-stone-500">
                  <span>{schoolProfile?.phone || 'Principal Office'}</span>
                  <span className="font-bold text-stone-800">Principal / Auth. Sign</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-teal-300" /> Print ID Card
                </button>
                <button
                  type="button"
                  onClick={() => setIdCardOpen(false)}
                  className="py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AnimatePresence>
  );
}
