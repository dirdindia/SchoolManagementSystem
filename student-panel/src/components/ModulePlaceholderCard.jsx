import React from 'react';
import { Sparkles } from 'lucide-react';

export function ModulePlaceholderCard({ item }) {
  return (
    <div className="bento-card p-8 rounded-[26px] max-w-2xl space-y-3">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
        <Sparkles className="w-3.5 h-3.5" /> Upcoming Module
      </div>
      <h2 className="text-lg font-display font-extrabold text-stone-900">{item?.label}</h2>
      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{item?.desc}</p>
      <p className="text-xs text-stone-400">
        This section shows zero dummy data and will automatically display live records once the corresponding school department module (Exam / Library / Canteen) is activated.
      </p>
    </div>
  );
}
