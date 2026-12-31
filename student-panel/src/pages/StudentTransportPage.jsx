import React from 'react';
import { Bus } from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';

export function StudentTransportPage() {
  const { student } = useStudentPortal();

  return (
    <div className="bento-card p-6 rounded-[26px] max-w-2xl space-y-4 text-xs">
      <h3 className="text-base font-display font-bold text-stone-900 flex items-center gap-2">
        <Bus className="w-4 h-4 text-teal-700" />
        Transport &amp; Commute Allocation
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
          <span className="text-stone-500 block">Commute Mode</span>
          <strong className="text-sm text-stone-900">{student?.transportMode || 'Self Drop'}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
          <span className="text-stone-500 block">Route / Hostel Slab</span>
          <strong className="text-sm text-stone-900">
            {student?.transportSlabName || 'Not Assigned'}
          </strong>
        </div>
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
          <span className="text-stone-500 block">Guardian &amp; Emergency Mobile</span>
          <strong className="text-sm text-stone-900">
            {student?.guardianName} ({student?.phone})
          </strong>
        </div>
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
          <span className="text-stone-500 block">Residential Address</span>
          <strong className="text-stone-900">{student?.address || 'Not Updated'}</strong>
        </div>
      </div>
    </div>
  );
}
