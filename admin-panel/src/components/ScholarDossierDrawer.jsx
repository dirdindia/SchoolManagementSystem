import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Phone, Bus, CalendarDays, Printer, BadgeCheck } from 'lucide-react';
import { useFinancialYear } from '../context/FinancialYearContext';
import { fetchStudentById } from '../services/studentsApi';
import { fetchFeeLedger, fetchFeeReceipts } from '../services/feesPayrollApi';
import { fetchSchoolProfile } from '../services/schoolProfileApi';
import { FeeReceiptModal } from './FeeReceiptModal';
import { FeePassbookModal } from './FeePassbookModal';

const houseColors = {
  Ashoka: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Tagore: 'bg-amber-50 text-amber-800 border-amber-200',
  Raman: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Shivaji: 'bg-rose-50 text-rose-700 border-rose-200'
};

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'ST';
}

export function ScholarDossierDrawer({ selectedStudent, onClose }) {
  const navigate = useNavigate();
  const { selectedYearId, selectedYear } = useFinancialYear();
  const [studentDossierTab, setStudentDossierTab] = useState('overview');
  const [fullStudent, setFullStudent] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [receiptsLoading, setReceiptsLoading] = useState(false);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [passbookOpen, setPassbookOpen] = useState(false);
  const [ledgerSummary, setLedgerSummary] = useState(null);
  const [schoolProfile, setSchoolProfile] = useState(null);

  useEffect(() => {
    setStudentDossierTab('overview');
    setIdCardOpen(false);
    setReceiptPreview(null);
    setPassbookOpen(false);
    setLedgerSummary(null);
    setFullStudent(null);
    if (!selectedStudent?._id) {
      setEnrollments([]);
      setReceipts([]);
      return;
    }
    fetchStudentById(selectedStudent._id)
      .then((res) => {
        setFullStudent(res.data?.student || null);
        setEnrollments(res.data?.enrollments || []);
      })
      .catch(() => {
        setFullStudent(null);
        setEnrollments([]);
      });
  }, [selectedStudent?._id]);

  useEffect(() => {
    if (!selectedStudent?._id || !selectedYearId) {
      setReceipts([]);
      return;
    }
    setReceiptsLoading(true);
    fetchFeeReceipts({ financialYearId: selectedYearId, studentId: selectedStudent._id, limit: 10 })
      .then((res) => setReceipts(res.data || []))
      .catch(() => setReceipts([]))
      .finally(() => setReceiptsLoading(false));
  }, [selectedStudent?._id, selectedYearId]);

  useEffect(() => {
    if ((!idCardOpen && !receiptPreview && !passbookOpen) || schoolProfile) return;
    fetchSchoolProfile()
      .then((data) => setSchoolProfile(data || {}))
      .catch(() => setSchoolProfile({}));
  }, [idCardOpen, receiptPreview, passbookOpen, schoolProfile]);

  const handleOpenPassbookModal = async () => {
    setPassbookOpen(true);
    if (!ledgerSummary && selectedStudent?._id && selectedYearId) {
      try {
        const res = await fetchFeeLedger({ financialYearId: selectedYearId, search: admNo, limit: 10 });
        const matched = (res.data || []).find((r) => String(r.studentId) === String(selectedStudent._id));
        if (matched) setLedgerSummary(matched);
      } catch {
        // fallback computed cleanly below
      }
    }
  };

  if (!selectedStudent) return null;

  const stu = { ...selectedStudent, ...(fullStudent || {}) };
  const admNo = stu.admissionNo || stu.id;
  const classLabel = stu.className
    ? `${stu.className}-${stu.sectionName}`
    : stu.grade;
  const roll = stu.rollNo || stu.roll || '—';
  const feeStatus = stu.feeStatus || stu.fees || 'Pending';
  const guardian = stu.guardianName || stu.parent || '—';
  const transportBase = stu.transportMode || stu.transport || 'Self Drop';
  const transport = stu.transportSlabName
    ? `${transportBase} (${stu.transportSlabName})`
    : transportBase;
  const fullCityLine = [stu.city, stu.state, stu.pinCode].filter(Boolean).join(', ');

  const closeDrawer = () => {
    setIdCardOpen(false);
    setReceiptPreview(null);
    setPassbookOpen(false);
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
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 block">
                  Scholar 360° Cross-Panel Dossier
                </span>
                <span className="text-[10px] text-stone-400">
                  Identity, Enrollments, Fees &amp; Medical Unified View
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
              <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 font-display font-extrabold text-xl flex items-center justify-center shrink-0">
                {getInitials(selectedStudent.name)}
              </div>
              <div>
                <h3 className="text-lg font-display font-bold text-stone-900">{selectedStudent.name}</h3>
                <p className="text-xs font-medium text-stone-500">
                  {admNo} • {classLabel} (Roll #{roll})
                </p>
                <span
                  className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    houseColors[selectedStudent.house] || 'bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  {selectedStudent.house ? `${selectedStudent.house} House • ` : ''}
                  {selectedStudent.category || 'General'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/80">
              {[
                { id: 'overview', label: 'Personal' },
                { id: 'academics', label: 'Parents & FY' },
                { id: 'fees-lib', label: 'Fee & Lib' },
                { id: 'health-bus', label: 'Addr & Med' }
              ].map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setStudentDossierTab(tab.id)}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    studentDossierTab === tab.id
                      ? 'bg-[#0F2A26] text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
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
                    <span className="text-[10px] text-stone-500 font-semibold block">Gender</span>
                    <span className="text-sm font-bold text-stone-900">{stu.gender || '—'}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <span className="text-[10px] text-stone-500 font-semibold block">DOB</span>
                    <span className="text-xs font-bold text-stone-900">{stu.dob || '—'}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <span className="text-[10px] text-stone-500 font-semibold block">Fee Status</span>
                    <span
                      className={`text-sm font-bold ${
                        feeStatus === 'Paid' ? 'text-teal-700' : 'text-amber-700'
                      }`}
                    >
                      {feeStatus}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  {[
                    ['Blood Group', stu.bloodGroup || 'Not Updated'],
                    ['Nationality / Religion', [stu.nationality || 'Indian', stu.religion].filter(Boolean).join(' • ')],
                    ['Mother Tongue', stu.motherTongue || 'Not Updated'],
                    ['Aadhaar Last 4', stu.aadhaarLast4 ? `XXXX-XXXX-${stu.aadhaarLast4}` : 'Not Updated'],
                    ['APAAR ID', stu.apaarId || 'Not Linked'],
                    ['Registered Mobile', stu.phone || '—'],
                    ['Alternate Mobile', stu.alternatePhone || '—'],
                    ['Email', stu.email || 'Not Set'],
                    ['Previous School', stu.previousSchool || '—'],
                    ['Commute / Hostel', transport]
                  ].map(([label, val]) => (
                    <div key={label} className="p-3 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between gap-2">
                      <span className="text-stone-500">{label}</span>
                      <strong className="text-stone-900 text-right truncate">{val}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {studentDossierTab === 'academics' && (
              <div className="space-y-4 text-xs">
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                    Parents &amp; Guardian Details
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      ['Primary Guardian', `${guardian}${stu.guardianRelation ? ` (${stu.guardianRelation})` : ''}`],
                      ["Father's Name & Mobile", `${stu.fatherName || '—'}${stu.fatherPhone ? ` • ${stu.fatherPhone}` : ''}`],
                      ["Father's Occupation", stu.fatherOccupation || '—'],
                      ["Mother's Name & Mobile", `${stu.motherName || '—'}${stu.motherPhone ? ` • ${stu.motherPhone}` : ''}`],
                      ["Mother's Occupation", stu.motherOccupation || '—'],
                      ['Guardian / Registered Phone', `${stu.phone || '—'}${stu.alternatePhone ? ` / Alt: ${stu.alternatePhone}` : ''}`]
                    ].map(([label, val]) => (
                      <div key={label} className="p-3 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between gap-2">
                        <span className="text-stone-500">{label}</span>
                        <strong className="text-stone-900 text-right">{val}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                    Financial Year Enrollment History
                  </span>
                  {enrollments.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-stone-500">
                      No enrollment history loaded.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {enrollments.map((en) => (
                        <div
                          key={en._id}
                          className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between"
                        >
                          <div>
                            <div className="font-bold text-stone-900 flex items-center gap-1.5">
                              <CalendarDays className="w-3.5 h-3.5 text-teal-700" />
                              FY {en.financialYearId?.label || '—'}
                            </div>
                            <div className="text-[11px] text-stone-500 mt-0.5">
                              {en.className} - Section {en.sectionName} (Roll #{en.rollNo})
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                            {en.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {studentDossierTab === 'fees-lib' && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-stone-700">Fee Account Status</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          feeStatus === 'Paid'
                            ? 'bg-teal-50 text-teal-700 border border-teal-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {feeStatus}
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenPassbookModal}
                        className="px-2.5 py-1 rounded-lg bg-[#0F2A26] text-white text-[10px] font-bold hover:bg-[#163B36] cursor-pointer"
                      >
                        Print Passbook
                      </button>
                    </div>
                  </div>
                  {receiptsLoading ? (
                    <p className="text-[11px] text-stone-500 pt-1 border-t border-stone-200/70">
                      Loading FY fee receipts...
                    </p>
                  ) : receipts.length > 0 ? (
                    <div className="space-y-2 pt-2 border-t border-stone-200/70">
                      {receipts.map((rc) => (
                        <div
                          key={rc._id}
                          className="p-2.5 rounded-xl bg-white border border-stone-200/80 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-bold text-stone-900 text-[11px]">
                              {rc.receiptNo} • {(rc.periodLabels || []).join(', ')}
                            </div>
                            <div className="text-[10px] text-stone-500">
                              {rc.paymentMode} • By {rc.collectedByName || 'Staff'} •{' '}
                              {rc.paidAt ? new Date(rc.paidAt).toLocaleDateString('en-IN') : '—'}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <strong className="text-teal-700 text-xs">
                              ₹{Number(rc.netPaid || 0).toLocaleString('en-IN')}
                            </strong>
                            <button
                              type="button"
                              onClick={() => setReceiptPreview(rc)}
                              className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 cursor-pointer"
                              title="Print Official Receipt"
                            >
                              <Printer className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-stone-500 pt-1 border-t border-stone-200/70">
                      No fee receipts recorded yet for this financial year.
                    </p>
                  )}
                </div>
              </div>
            )}

            {studentDossierTab === 'health-bus' && (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-stone-600 block">
                    Residential Address &amp; Emergency Contact
                  </span>
                  <div>
                    <span className="text-stone-500 block">Present Address</span>
                    <strong className="text-stone-900">
                      {[stu.address, fullCityLine].filter(Boolean).join(', ') || 'Not Updated'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-stone-500 block">Permanent Address</span>
                    <strong className="text-stone-900">{stu.permanentAddress || 'Same / Not Updated'}</strong>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-stone-200/70">
                    <span className="text-stone-500">Emergency Contact</span>
                    <strong className="text-stone-900">
                      {stu.emergencyContactName || '—'} {stu.emergencyContactPhone ? `(${stu.emergencyContactPhone})` : ''}
                    </strong>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-sky-800 block">
                    Transport / Hostel Allocation
                  </span>
                  <strong className="text-stone-900 block">{transport}</strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-rose-700 block">
                    Health &amp; Medical Profile
                  </span>
                  {[
                    ['Blood Group', stu.bloodGroup || 'Not Updated'],
                    ['Height / Weight', `${stu.heightCm || '—'} / ${stu.weightKg || '—'}`],
                    ['Known Allergies', stu.allergies || 'None Recorded'],
                    ['Medical Notes', stu.medicalConditions || 'None Recorded']
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between gap-2">
                      <span className="text-stone-600">{label}</span>
                      <strong className="text-stone-900 text-right">{val}</strong>
                    </div>
                  ))}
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
              ID Card Preview
            </button>
            <button
              type="button"
              onClick={() => {
                const targetQuery = admNo || selectedStudent.name || '';
                navigate(`/fees-payroll?search=${encodeURIComponent(targetQuery)}`);
                closeDrawer();
              }}
              className="py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold cursor-pointer"
            >
              Open Fee Ledger
            </button>
          </div>
        </motion.div>

        {/* STUDENT ID CARD PREVIEW & PRINT MODAL */}
        {idCardOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs">
            <style>{`
              @media print {
                body * { visibility: hidden !important; }
                #student-id-card-printable, #student-id-card-printable * { visibility: visible !important; }
                #student-id-card-printable {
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
                  <h4 className="text-sm font-display font-extrabold text-stone-900">Student Identity Card</h4>
                  <p className="text-[11px] text-stone-500">
                    Session {selectedYear?.label ? `FY ${selectedYear.label}` : 'Current'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIdCardOpen(false)}
                  className="p-1.5 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* PVC-style Vertical Student ID Card */}
              <div
                id="student-id-card-printable"
                className="mx-auto w-[300px] rounded-2xl overflow-hidden border border-stone-300 shadow-lg bg-white text-stone-900"
              >
                <div className="bg-[#0F2A26] text-white px-4 py-3.5 text-center relative">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-amber-300 font-bold">
                    Student Identity Card
                  </div>
                  <div className="text-sm font-display font-extrabold leading-tight mt-0.5">
                    {schoolProfile?.name || 'School ERP Campus'}
                  </div>
                  <div className="text-[10px] text-teal-200/90 mt-0.5 truncate">
                    {[schoolProfile?.city, schoolProfile?.state].filter(Boolean).join(', ') ||
                      schoolProfile?.address ||
                      [schoolProfile?.board, schoolProfile?.affiliationNo ? `Aff. ${schoolProfile.affiliationNo}` : '']
                        .filter(Boolean)
                        .join(' • ') ||
                      'Official Academic Campus'}
                  </div>
                </div>

                <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-1 flex items-center justify-between text-[10px] font-bold text-amber-900">
                  <span>Session: {selectedYear?.label || '—'}</span>
                  <span>Adm No: {admNo}</span>
                </div>

                <div className="p-4 flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-2xl bg-teal-50 border-2 border-[#0F2A26]/20 text-[#0F2A26] font-display font-extrabold text-2xl flex items-center justify-center shadow-inner">
                    {getInitials(selectedStudent.name)}
                  </div>
                  <h5 className="text-base font-display font-extrabold text-stone-900 mt-2.5 leading-tight">
                    {selectedStudent.name}
                  </h5>
                  <p className="text-xs font-bold text-teal-800 mt-0.5">
                    {classLabel} • Roll #{roll}
                  </p>
                  {selectedStudent.house && (
                    <span
                      className={`mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        houseColors[selectedStudent.house] || 'bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      {selectedStudent.house} House
                    </span>
                  )}

                  <div className="w-full mt-3.5 pt-3 border-t border-stone-200 text-left space-y-1.5 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500">Father / Guardian</span>
                      <strong className="text-stone-900 text-right truncate">{guardian}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500">Emergency Ph.</span>
                      <strong className="text-stone-900 font-mono">{selectedStudent.phone || '—'}</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500">DOB / Blood Grp</span>
                      <strong className="text-stone-900">
                        {selectedStudent.dob || '—'} / {selectedStudent.bloodGroup || '—'}
                      </strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-stone-500">Commute</span>
                      <strong className="text-stone-900 text-right truncate">{transport}</strong>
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

        <FeeReceiptModal
          receipt={receiptPreview}
          schoolProfile={schoolProfile}
          yearLabel={selectedYear?.label}
          onClose={() => setReceiptPreview(null)}
        />

        <FeePassbookModal
          open={passbookOpen}
          studentInfo={{
            name: stu.name,
            admissionNo: admNo,
            classLabel,
            rollNo: roll,
            guardianName: guardian,
            phone: stu.phone,
            transportMode: stu.transportMode,
            category: stu.category
          }}
          summary={
            ledgerSummary || {
              billingCycle: 'Quarterly',
              netAnnual: receipts.reduce((s, r) => s + Number(r.baseAmount || 0), 0),
              classAnnual: receipts.reduce((s, r) => s + Number(r.baseAmount || 0), 0),
              transportAnnual: 0,
              concessionAnnual: 0,
              paidTotal: receipts.reduce((s, r) => s + Number(r.netPaid || 0), 0),
              balanceDue: 0,
              periods: [],
              paidPeriods: [],
              feeStatus
            }
          }
          receipts={receipts}
          schoolProfile={schoolProfile}
          selectedYear={selectedYear}
          loading={receiptsLoading}
          onClose={() => setPassbookOpen(false)}
          onViewReceipt={(rc) => setReceiptPreview(rc)}
        />
      </div>
    </AnimatePresence>
  );
}
