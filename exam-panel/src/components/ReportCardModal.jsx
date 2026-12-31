import React from 'react';
import { X, Printer, Award } from 'lucide-react';

export function ReportCardModal({ result, term, schoolProfile, activeYear, onClose }) {
  if (!result) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-3xl w-full shadow-2xl overflow-hidden my-6">
        <div className="no-print px-6 py-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-display font-extrabold text-stone-900">
              NEP 360&deg; Holistic Progress / Report Card
            </h3>
            <p className="text-[11px] text-stone-500">
              {result.studentName} &bull; {result.className}-{result.sectionName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print Report Card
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
          {/* Header Banner */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b-2 border-[#0F2A26]">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#0F2A26] p-2 flex items-center justify-center shrink-0">
                <img
                  src={schoolProfile?.logoUrl || '/school-logo.svg'}
                  alt="School Crest"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-lg font-display font-extrabold text-stone-950 uppercase">
                  {schoolProfile?.name || 'Gurukul International School'}
                </h2>
                <p className="text-[11px] text-stone-600">
                  {schoolProfile?.board || 'CBSE'} Affiliation No: {schoolProfile?.affiliationNo || '2130849'} &bull;{' '}
                  {schoolProfile?.address || 'Campus Road'}
                </p>
                <div className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-900 font-bold text-[10px] uppercase">
                  <Award className="w-3 h-3 text-teal-700" />
                  Academic Statement of Marks &mdash; {term?.name} ({activeYear?.label || '2026-27'})
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-stone-400">Result Status</div>
              <div
                className={`text-sm font-display font-extrabold px-3 py-1 rounded-xl border inline-block mt-0.5 ${
                  result.resultStatus === 'PASS'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : result.resultStatus === 'COMPARTMENT'
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-stone-100 border-stone-200 text-stone-600'
                }`}
              >
                {result.resultStatus}
              </div>
            </div>
          </div>

          {/* Student Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
            <div>
              <div className="text-[10px] uppercase font-bold text-stone-400">Student Name</div>
              <div className="font-bold text-stone-950 text-sm">{result.studentName}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-stone-400">Admission No.</div>
              <div className="font-mono font-bold text-stone-900">{result.admissionNo}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-stone-400">Class / Section / Roll</div>
              <div className="font-bold text-stone-900">
                {result.className}-{result.sectionName} (Roll #{result.rollNo})
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-stone-400">Father&apos;s Name</div>
              <div className="font-semibold text-stone-800">{result.fatherName || 'Registered Guardian'}</div>
            </div>
          </div>

          {/* Subject Marks Table */}
          {result.subjects?.length > 0 ? (
            <div className="overflow-x-auto border border-stone-200 rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0F2A26] text-white text-[10px] uppercase font-bold">
                  <tr>
                    <th className="px-3.5 py-2.5">Subject</th>
                    <th className="px-3.5 py-2.5 text-center">Theory</th>
                    <th className="px-3.5 py-2.5 text-center">Practical</th>
                    <th className="px-3.5 py-2.5 text-center">Grace</th>
                    <th className="px-3.5 py-2.5 text-center">Total / Max</th>
                    <th className="px-3.5 py-2.5 text-center">Grade</th>
                    <th className="px-3.5 py-2.5">Status / Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {result.subjects.map((sub) => (
                    <tr key={sub._id}>
                      <td className="px-3.5 py-2.5 font-bold text-stone-900">
                        {sub.subjectName}
                        {sub.subjectCode && (
                          <span className="ml-1.5 text-[10px] text-stone-400 font-mono">({sub.subjectCode})</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-center tabular-nums">
                        {sub.isAbsent ? 'AB' : sub.marksObtained}
                      </td>
                      <td className="px-3.5 py-2.5 text-center tabular-nums">
                        {sub.isAbsent ? '-' : sub.practicalMarks}
                      </td>
                      <td className="px-3.5 py-2.5 text-center tabular-nums text-amber-700 font-semibold">
                        {sub.graceMarks > 0 ? `+${sub.graceMarks}` : '-'}
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-bold tabular-nums">
                        {sub.totalMarks} / {sub.maxMarks}
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-display font-extrabold text-teal-900">
                        {sub.grade}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            sub.isPass ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {sub.isAbsent ? 'Absent' : sub.isPass ? 'Pass' : 'Compartment'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-stone-500">
              Marks have not been recorded yet for this student in {term?.name}.
            </div>
          )}

          {/* Aggregate Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200">
              <div className="text-[10px] font-bold uppercase text-teal-700">Grand Total</div>
              <div className="text-lg font-display font-extrabold text-teal-950 tabular-nums">
                {result.totalObtained} / {result.totalMax}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
              <div className="text-[10px] font-bold uppercase text-stone-500">Percentage</div>
              <div className="text-lg font-display font-extrabold text-stone-900 tabular-nums">
                {result.percentage}%
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
              <div className="text-[10px] font-bold uppercase text-stone-500">Overall Grade</div>
              <div className="text-lg font-display font-extrabold text-stone-900">
                {result.overallGrade}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
              <div className="text-[10px] font-bold uppercase text-stone-500">CGPA / Grade Pt</div>
              <div className="text-lg font-display font-extrabold text-stone-900 tabular-nums">
                {result.gradePoint}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 text-center text-[11px] text-stone-600 font-semibold">
            <div>
              <div className="border-t border-stone-400 pt-1.5">Class Teacher</div>
            </div>
            <div>
              <div className="border-t border-stone-400 pt-1.5">Controller of Examinations</div>
            </div>
            <div>
              <div className="border-t border-stone-400 pt-1.5">Principal Signature</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
