import React from 'react';
import { X, Printer, ShieldCheck, AlertTriangle } from 'lucide-react';

function fmtDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function AdmitCardModal({ card, term, schoolProfile, activeYear, onClose }) {
  if (!card) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-3xl w-full shadow-2xl overflow-hidden my-6">
        <div className="no-print px-6 py-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-display font-extrabold text-stone-900">
              Examination Hall Ticket / Admit Card
            </h3>
            <p className="text-[11px] text-stone-500">
              {card.hallTicketNo} &bull; {card.studentName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print Admit Card
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-stone-200 text-stone-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-5 text-xs text-stone-800">
          {/* School Header */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b-2 border-stone-800">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#0F2A26] p-2 flex items-center justify-center shrink-0">
                <img
                  src={schoolProfile?.logoUrl || '/school-logo.svg'}
                  alt="School Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-lg font-display font-extrabold text-stone-950 uppercase tracking-tight">
                  {schoolProfile?.name || 'Gurukul International School'}
                </h2>
                <p className="text-[11px] text-stone-600">
                  {schoolProfile?.address || 'Campus Road'} &bull; {schoolProfile?.board || 'CBSE'} Affiliation No:{' '}
                  {schoolProfile?.affiliationNo || '2130849'}
                </p>
                <p className="text-[11px] font-bold text-teal-800 mt-0.5 uppercase">
                  ADMIT CARD &mdash; {term?.name} ({activeYear?.label || '2026-27'})
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-stone-400">Hall Ticket No.</div>
              <div className="text-sm font-mono font-extrabold text-stone-900">{card.hallTicketNo}</div>
              <span
                className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  card.feeCleared
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {card.feeCleared ? (
                  <>
                    <ShieldCheck className="w-3 h-3" /> Fee NOC Cleared
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3" /> Fee Dues: {card.feeStatus}
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Candidate Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
            <div>
              <div className="text-[10px] text-stone-400 font-bold uppercase">Candidate Name</div>
              <div className="font-bold text-stone-950 text-sm">{card.studentName}</div>
            </div>
            <div>
              <div className="text-[10px] text-stone-400 font-bold uppercase">Admission No.</div>
              <div className="font-mono font-bold text-stone-900">{card.admissionNo}</div>
            </div>
            <div>
              <div className="text-[10px] text-stone-400 font-bold uppercase">Class &amp; Roll No.</div>
              <div className="font-bold text-stone-900">
                {card.className}-{card.sectionName} (Roll #{card.rollNo})
              </div>
            </div>
            <div>
              <div className="text-[10px] text-stone-400 font-bold uppercase">Guardian / Father</div>
              <div className="font-semibold text-stone-800">{card.fatherName || 'Registered Guardian'}</div>
            </div>
          </div>

          {/* Examination Schedule Table */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-2">
              Official Examination Datesheet ({card.className})
            </h4>
            {card.examSubjects?.length ? (
              <div className="overflow-x-auto border border-stone-200 rounded-2xl">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-stone-100 text-[10px] uppercase text-stone-600 font-bold">
                    <tr>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Subject</th>
                      <th className="px-3 py-2.5">Timing / Shift</th>
                      <th className="px-3 py-2.5">Block / Room</th>
                      <th className="px-3 py-2.5 text-right">Invigilator Sign</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {card.examSubjects.map((sub) => (
                      <tr key={sub._id}>
                        <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{fmtDate(sub.examDate)}</td>
                        <td className="px-3 py-2.5">
                          <span className="font-bold text-stone-900">{sub.subjectName}</span>
                          {sub.subjectCode && (
                            <span className="ml-1.5 text-[10px] text-stone-400 font-mono">({sub.subjectCode})</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          {sub.startTime} &ndash; {sub.endTime} ({sub.shift})
                        </td>
                        <td className="px-3 py-2.5 text-stone-600">{sub.roomHint}</td>
                        <td className="px-3 py-2.5 text-right text-stone-300">_____________</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-stone-500">
                No datesheet entries scheduled yet for {card.className} in this term.
              </div>
            )}
          </div>

          {/* Instructions + Signatures */}
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-[11px] text-stone-600 space-y-1">
            <div className="font-bold text-stone-800">Examination Instructions:</div>
            <p>{term?.instructions}</p>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 text-center text-[11px] text-stone-600 font-semibold">
            <div>
              <div className="border-t border-stone-400 pt-1.5">Candidate Signature</div>
            </div>
            <div>
              <div className="border-t border-stone-400 pt-1.5">Controller of Examinations</div>
            </div>
            <div>
              <div className="border-t border-stone-400 pt-1.5">Principal Signature &amp; Seal</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
