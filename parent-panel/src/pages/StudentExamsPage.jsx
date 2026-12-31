import React, { useEffect, useState } from 'react';
import { Award, CalendarDays, Ticket, FileSpreadsheet, Printer, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useParentPortal } from '../context/ParentPortalContext';
import { fetchStudentExams } from '../services/parentPortalApi';

export function StudentExamsPage() {
  const { auth, selectedYearId, activeChildId, currentYear, student, enrollment, schoolProfile } =
    useParentPortal();
  const [tab, setTab] = useState('results');
  const [bundle, setBundle] = useState({
    terms: [],
    datesheets: [],
    admitCards: [],
    publishedResults: [],
    gradingScales: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth?.token) return;
    setLoading(true);
    fetchStudentExams(selectedYearId)
      .then((data) => {
        if (data) setBundle(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [auth?.token, selectedYearId, activeChildId]);

  const gradingScales = bundle.gradingScales || [];

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center gap-2">
        {[
          { id: 'results', label: `Report Cards (${bundle.publishedResults?.length || 0})`, icon: FileSpreadsheet },
          { id: 'admit', label: `Admit Cards & Datesheet (${bundle.datesheets?.length || 0})`, icon: Ticket },
          { id: 'grading', label: 'CBSE Grading Scale', icon: Award }
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              type="button"
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F2A26] text-white border-[#0F2A26] shadow-sm'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bento-card p-8 rounded-[26px] text-center text-xs text-stone-500">
          Loading child examination records...
        </div>
      ) : tab === 'results' ? (
        <div className="space-y-4">
          {bundle.publishedResults?.length === 0 ? (
            <div className="bento-card p-8 rounded-[26px] text-center text-xs text-stone-500">
              No examination results published for {student?.name || 'child'} in{' '}
              {currentYear?.label || 'this session'} yet.
            </div>
          ) : (
            bundle.publishedResults.map((res) => (
              <div key={res.term._id} className="bento-card p-6 rounded-[26px] space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200">
                  <div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                      {res.term.code} &bull; {schoolProfile?.name || 'School'}
                    </span>
                    <h3 className="text-base font-display font-extrabold text-stone-900 mt-1">
                      {res.term.name} &mdash; Statement of Marks
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      {student?.name} ({student?.admissionNo}) &bull; {enrollment?.className}-
                      {enrollment?.sectionName} (Roll #{enrollment?.rollNo})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full font-bold text-[11px] border ${
                        res.resultStatus === 'PASS'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {res.resultStatus} ({res.percentage}% &bull; {res.overallGrade})
                    </span>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="no-print px-3 py-1.5 rounded-xl bg-[#0F2A26] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print
                    </button>
                  </div>
                </div>

                {res.subjects.length === 0 ? (
                  <p className="text-stone-500">Subject marks pending entry.</p>
                ) : (
                  <div className="overflow-x-auto border border-stone-200 rounded-2xl">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-stone-100 text-[10px] uppercase font-bold text-stone-600">
                        <tr>
                          <th className="px-3.5 py-2.5">Subject</th>
                          <th className="px-3.5 py-2.5 text-center">Theory</th>
                          <th className="px-3.5 py-2.5 text-center">Practical</th>
                          <th className="px-3.5 py-2.5 text-center">Grace</th>
                          <th className="px-3.5 py-2.5 text-center">Total / Max</th>
                          <th className="px-3.5 py-2.5 text-center">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {res.subjects.map((sub) => (
                          <tr key={sub._id}>
                            <td className="px-3.5 py-2.5 font-bold text-stone-900">{sub.subjectName}</td>
                            <td className="px-3.5 py-2.5 text-center">
                              {sub.isAbsent ? 'AB' : sub.marksObtained}
                            </td>
                            <td className="px-3.5 py-2.5 text-center">
                              {sub.isAbsent ? '-' : sub.practicalMarks}
                            </td>
                            <td className="px-3.5 py-2.5 text-center text-amber-700 font-semibold">
                              {sub.graceMarks > 0 ? `+${sub.graceMarks}` : '-'}
                            </td>
                            <td className="px-3.5 py-2.5 text-center font-bold">
                              {sub.totalMarks} / {sub.maxMarks}
                            </td>
                            <td className="px-3.5 py-2.5 text-center font-display font-extrabold text-teal-900">
                              {sub.grade}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : tab === 'admit' ? (
        <div className="space-y-4">
          {bundle.admitCards?.length > 0 &&
            bundle.admitCards.map((card) => (
              <div key={card.term._id} className="bento-card p-6 rounded-[26px] space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200">
                  <div>
                    <h3 className="text-base font-display font-extrabold text-stone-900">
                      Official Hall Ticket &mdash; {card.term.name}
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      {student?.name} ({student?.admissionNo}) &bull; {enrollment?.className}-
                      {enrollment?.sectionName} (Roll #{enrollment?.rollNo})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full border font-bold text-[10px] inline-flex items-center gap-1 ${
                        card.feeCleared
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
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
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="no-print px-3 py-1.5 rounded-xl bg-[#0F2A26] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Hall Ticket
                    </button>
                  </div>
                </div>

                {card.subjects.length === 0 ? (
                  <p className="text-stone-500">No datesheet published for child&apos;s class yet.</p>
                ) : (
                  <div className="overflow-x-auto border border-stone-200 rounded-2xl">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-stone-100 text-[10px] uppercase font-bold text-stone-600">
                        <tr>
                          <th className="px-3.5 py-2.5">Date</th>
                          <th className="px-3.5 py-2.5">Subject</th>
                          <th className="px-3.5 py-2.5">Timing / Shift</th>
                          <th className="px-3.5 py-2.5">Room / Block</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {card.subjects.map((sub) => (
                          <tr key={sub._id}>
                            <td className="px-3.5 py-2.5 font-bold">
                              {new Date(sub.examDate).toLocaleDateString('en-IN')}
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-stone-900">
                              {sub.subjectName}
                            </td>
                            <td className="px-3.5 py-2.5">
                              {sub.startTime} - {sub.endTime} ({sub.shift})
                            </td>
                            <td className="px-3.5 py-2.5 text-stone-600">{sub.roomHint}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}

          <div className="bento-card p-6 rounded-[26px] space-y-4 text-xs">
            <h3 className="text-base font-display font-bold text-stone-900 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-teal-700" />
              Class Datesheet Schedule ({enrollment?.className || 'Class'})
            </h3>
            {bundle.datesheets?.length === 0 ? (
              <p className="text-stone-500">No examination datesheets published yet.</p>
            ) : (
              bundle.datesheets.map((d) => (
                <div key={d.term._id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <div className="font-bold text-stone-900">
                    {d.term.name} ({d.term.code})
                  </div>
                  {d.subjects.length === 0 ? (
                    <p className="text-stone-500">No subject dates set for {enrollment?.className}.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {d.subjects.map((s) => (
                        <div key={s._id} className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center justify-between">
                          <div>
                            <div className="font-bold text-stone-900">{s.subjectName}</div>
                            <div className="text-[11px] text-stone-500">
                              {s.startTime}-{s.endTime} &bull; {s.roomHint}
                            </div>
                          </div>
                          <span className="font-mono font-bold text-teal-800">
                            {new Date(s.examDate).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="bento-card p-6 rounded-[26px] space-y-4">
          <h3 className="text-base font-display font-bold text-stone-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" />
            Official School CBSE Grading Scale
          </h3>
          {gradingScales.length === 0 ? (
            <p className="text-xs text-stone-500">No grading scale published by admin yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {gradingScales.map((g) => (
                <div key={g._id || g.grade} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                  <div className="flex items-center justify-between">
                    <strong className="text-base font-display text-teal-900">{g.grade}</strong>
                    <span className="font-bold text-stone-700">{g.gradePoint} pts</span>
                  </div>
                  <div className="text-[11px] text-stone-600 mt-1">
                    {g.minMarks}% &ndash; {g.maxMarks}%
                  </div>
                  <div className="text-[10px] text-stone-400 mt-0.5">{g.remark}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
