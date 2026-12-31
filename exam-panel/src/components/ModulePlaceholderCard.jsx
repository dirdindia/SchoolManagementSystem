import React from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

export function ModulePlaceholderCard({ item }) {
  return (
    <div className="bento-card p-6 sm:p-8 rounded-[26px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
            <Sparkles className="w-3.5 h-3.5" /> Phase {item?.phase || 'P2'} Roadmap Module
          </span>
          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-stone-900 mt-2">
            {item?.label || 'Exam Module'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl">
            {item?.desc || 'Scheduled for Phase 2 Exam Cell expansion.'}
          </p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs text-stone-600 space-y-2">
        <div className="font-bold text-stone-900 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-teal-600" />
          Route &amp; Navigation Registered
        </div>
        <p>
          All core MVP Exam workflows (Exam Setup, Datesheet Builder, Hall Tickets with Fee NOC,
          Marks Entry Control, Grace Moderation, Result Processing &amp; Printable Report Cards) are live.
          This P2 screen can be activated on top of existing `ExamTerm` and `ExamSchedule` collections without schema breakage.
        </p>
      </div>
    </div>
  );
}
