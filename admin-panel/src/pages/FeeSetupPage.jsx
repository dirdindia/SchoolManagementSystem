import React from 'react';

const feeSlabs = [];

export function FeeSetupPage() {
  return (
    <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-display font-extrabold text-stone-900">Master Fee Structure & Installments</h2>
          <p className="text-xs text-stone-500">Fee Setup will be connected after Global Masters are completed.</p>
        </div>
      </div>
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="bg-stone-50 text-stone-500 border-y border-stone-200 uppercase text-[11px]">
            <th className="py-3 px-4">Academic Wing</th>
            <th className="py-3 px-4">Annual Tuition</th>
            <th className="py-3 px-4">Smart Lab & Tech</th>
            <th className="py-3 px-4">Installment Plan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 tabular-nums">
          {feeSlabs.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-8 text-center text-stone-400">
                No fee slabs configured yet (API pending).
              </td>
            </tr>
          ) : (
            feeSlabs.map((fs) => (
              <tr key={fs.wing}>
                <td className="py-3.5 px-4 font-bold text-stone-900">{fs.wing}</td>
                <td className="py-3.5 px-4 font-semibold text-teal-800">{fs.tuition}</td>
                <td className="py-3.5 px-4">{fs.labTech}</td>
                <td className="py-3.5 px-4 font-bold text-orange-700">{fs.quarterly}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
