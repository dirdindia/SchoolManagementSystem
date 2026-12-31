import React from 'react';
import { Award, CheckCircle2, Printer, X } from 'lucide-react';

export function OfficialCertificateModal({ certificate, schoolProfile = {}, yearLabel = '', onClose }) {
  if (!certificate) return null;

  const sp = schoolProfile || {};
  const stu = typeof certificate.studentId === 'object' && certificate.studentId ? certificate.studentId : {};
  const fyLabel = certificate.financialYearId?.label || yearLabel || 'Current Session';
  const issuedDate = certificate.issuedAt
    ? new Date(certificate.issuedAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const cityLine = [sp.address, sp.city, sp.state, sp.pinCode].filter(Boolean).join(', ');
  const affLine = [
    sp.board ? `${sp.board} Affiliated` : '',
    sp.affiliationNo ? `Aff. No: ${sp.affiliationNo}` : '',
    sp.schoolCode ? `School Code: ${sp.schoolCode}` : '',
    sp.udiseCode ? `UDISE: ${sp.udiseCode}` : ''
  ]
    .filter(Boolean)
    .join(' • ');

  const isTc = certificate.certificateType === 'Transfer Certificate (TC)';
  const isCharacter = certificate.certificateType === 'Character Certificate';
  const isFeePaid = certificate.certificateType === 'Fee Paid Certificate';
  const guardian = certificate.guardianName || stu.fatherName || stu.guardianName || 'Guardian';

  return (
    <div className="fixed inset-0 z-[75] bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 12mm; }
          body * { visibility: hidden !important; }
          #official-certificate-printable, #official-certificate-printable * {
            visibility: visible !important;
          }
          #official-certificate-printable {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            box-shadow: none !important;
            border-radius: 6px !important;
          }
          .no-print-cert { display: none !important; }
        }
      `}</style>

      <div className="w-full max-w-2xl my-auto">
        <div
          id="official-certificate-printable"
          className="bg-white rounded-3xl shadow-2xl border-2 border-[#0F2A26] overflow-hidden text-stone-900"
        >
          {/* Letterhead */}
          <div className="bg-gradient-to-r from-[#0F2A26] via-[#133832] to-[#0A1D1A] text-white px-6 py-5 border-b-4 border-amber-400">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 p-1.5 flex items-center justify-center shrink-0">
                  <img src={sp.logoUrl || '/school-logo.svg'} alt="School Crest" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-display font-extrabold tracking-tight leading-snug">
                    {sp.name || 'Gurukul International School'}
                  </h2>
                  {cityLine && <p className="text-[11px] text-teal-100/85 truncate">{cityLine}</p>}
                  {affLine && <p className="text-[10px] text-amber-200 font-semibold mt-0.5">{affLine}</p>}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="no-print-cert p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Close Certificate"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5 text-xs">
            <div className="text-center space-y-1.5 border-b border-stone-200 pb-4">
              <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 font-extrabold uppercase tracking-[0.12em] text-[11px]">
                <Award className="w-3.5 h-3.5 text-amber-700" />
                {certificate.certificateType}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-stone-600">
                <span>
                  Ref / Certificate No.:{' '}
                  <strong className="font-mono text-stone-900">{certificate.certificateNo || certificate.requestNo}</strong>
                </span>
                <span>
                  Date of Issue: <strong className="text-stone-900">{issuedDate}</strong>
                </span>
              </div>
            </div>

            {isTc ? (
              <div className="space-y-3">
                <p className="text-xs text-stone-700 leading-relaxed">
                  This is to certify the academic withdrawal and Transfer Certificate particulars of the scholar below from{' '}
                  <strong>{sp.name || 'the School'}</strong>:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-stone-50 p-4 rounded-2xl border border-stone-200/80">
                  {[
                    ['Student Name', certificate.studentName],
                    ['Admission No.', certificate.admissionNo],
                    ["Father's / Guardian's Name", guardian],
                    ["Mother's Name", stu.motherName || '—'],
                    ['APAAR / PEN ID', stu.apaarId || 'Not Linked'],
                    ['Date of Birth', stu.dob || '—'],
                    ['Last Class Studied', `${certificate.className} - ${certificate.sectionName} (FY ${fyLabel})`],
                    ['Last Date Attended', certificate.lastAttendedDate || issuedDate],
                    ['Destination / Reason', certificate.destinationSchool || certificate.purpose],
                    [
                      'Fee & Office NOC',
                      certificate.nocChecks?.feeClear
                        ? 'Cleared (Zero Dues)'
                        : `Checked (₹${Number(certificate.nocChecks?.feePendingAmount || 0).toLocaleString('en-IN')})`
                    ],
                    ['General Conduct', 'Good & Satisfactory']
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2 border-b border-stone-200/60 pb-1">
                      <span className="text-stone-500">{k}</span>
                      <strong className="text-stone-900 text-right">{v}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-stone-50/80 p-5 rounded-2xl border border-stone-200/80 space-y-3 leading-relaxed text-[13px] text-stone-800">
                <p>
                  This is to certify that <strong>{certificate.studentName}</strong>, son/daughter of{' '}
                  <strong>{guardian}</strong>, bearing Admission No.{' '}
                  <strong className="font-mono">{certificate.admissionNo}</strong>
                  {stu.dob ? ` (Date of Birth: ${stu.dob})` : ''}, is a bonafide scholar of{' '}
                  <strong>{sp.name || 'our institution'}</strong>, studying in{' '}
                  <strong>
                    Class {certificate.className} - Section {certificate.sectionName}
                  </strong>{' '}
                  (Roll #{certificate.rollNo || '—'}) during Academic Session <strong>FY {fyLabel}</strong>.
                </p>

                {isCharacter && (
                  <p>
                    During the period of study at this campus, the student has maintained exemplary discipline, moral integrity,
                    and satisfactory academic conduct. We wish them success in all future endeavours.
                  </p>
                )}

                {isFeePaid && (
                  <p>
                    As per Accounts Desk records for <strong>FY {fyLabel}</strong>, total tuition &amp; composite fees paid
                    amount to{' '}
                    <strong>₹{Number(certificate.nocChecks?.feePaidTotal || 0).toLocaleString('en-IN')}</strong> with{' '}
                    {certificate.nocChecks?.feeClear ? (
                      <strong className="text-emerald-800">Zero Pending Balance (Cleared)</strong>
                    ) : (
                      <strong>
                        Pending Balance of ₹{Number(certificate.nocChecks?.feePendingAmount || 0).toLocaleString('en-IN')}
                      </strong>
                    )}
                    .
                  </p>
                )}

                <p className="text-xs text-stone-600 pt-1">
                  <strong>Purpose / Issued For:</strong> {certificate.purpose}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-dashed border-stone-300 flex flex-wrap items-end justify-between gap-4">
              <div className="text-[11px] text-stone-500 space-y-1">
                <div className="inline-flex items-center gap-1 text-emerald-800 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified &amp; Approved by {certificate.reviewedByName || 'School Office'}
                </div>
                {certificate.adminRemarks && (
                  <div className="text-[10px] text-stone-500">Office Remarks: {certificate.adminRemarks}</div>
                )}
              </div>

              <div className="flex items-end gap-4 shrink-0">
                {sp.sealUrl && <img src={sp.sealUrl} alt="School Seal" className="h-14 w-14 object-contain opacity-90" />}
                <div className="text-center min-w-[140px]">
                  {sp.signatureUrl ? (
                    <img src={sp.signatureUrl} alt="Principal Signature" className="h-9 mx-auto object-contain mb-0.5" />
                  ) : (
                    <div className="h-8" />
                  )}
                  <div className="border-t border-stone-400 pt-1 text-[10px] font-bold text-stone-700">
                    Principal / Authorised Signatory
                    {sp.principalName ? ` • ${sp.principalName}` : ''}
                  </div>
                </div>
              </div>
            </div>

            <div className="no-print-cert pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4 text-teal-300" /> Print / Save PDF
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white font-semibold text-stone-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
