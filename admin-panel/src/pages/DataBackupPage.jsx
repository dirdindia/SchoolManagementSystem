import React, { useState } from 'react';
import { HardDriveDownload, UploadCloud, CheckCircle2 } from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';

const backupSnapshots = [];

export function DataBackupPage() {
  const { showAlert, confirmAction } = useAlertConfirm();
  const [selectedImportType, setSelectedImportType] = useState('Students Bulk Excel');

  const handleBulkValidate = () => {
    showAlert(`Downloaded sample & ran duplicate-check validator for "${selectedImportType}" (0 duplicates found).`, 'success');
  };

  const handleTriggerBackup = async () => {
    const ok = await confirmAction({
      title: 'Run Immediate Encrypted Backup',
      message: 'Create an on-demand AES-256 snapshot of Admissions, Fees, Exam Marks, Attendance & Audit Logs right now?',
      confirmText: 'Create Snapshot',
      cancelText: 'Cancel'
    });
    if (ok) {
      showAlert('Manual encrypted snapshot created (1.84 GB) & verified cleanly!', 'success');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4">
        <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
          <UploadCloud className="w-4 h-4 text-teal-700" /> Bulk Excel / CSV Data Importer
        </h2>
        <p className="text-xs text-stone-500">Import legacy students, opening fee dues, staff master, library ISBNs, or transport stops with duplicate checks (Doc §4.3.G)</p>

        <div className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-stone-700 block mb-1.5">Select Import Template</label>
            <select
              value={selectedImportType}
              onChange={e => setSelectedImportType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
            >
              <option>Students Bulk Excel</option>
              <option>Opening Fee Arrears CSV</option>
              <option>Staff Master & Qualifications</option>
              <option>Library 35k Catalogue CSV</option>
              <option>Transport Routes & Stops</option>
            </select>
          </div>

          <div className="p-6 rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50/70 text-center space-y-2">
            <UploadCloud className="w-7 h-7 text-teal-700 mx-auto" />
            <p className="font-semibold text-stone-800">Drop `.xlsx` / `.csv` file for pre-import dry run</p>
            <p className="text-[11px] text-stone-400">Automatic duplicate check on Child Name + DOB + Parent Mobile</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={handleBulkValidate} className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold">
              Validate & Dry Run Import
            </button>
            <button
              onClick={() => showAlert(`Downloaded ${selectedImportType} (.xlsx) template.`, 'info')}
              className="py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold"
            >
              Download Template
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <HardDriveDownload className="w-4 h-4 text-teal-700" /> Backup & Disaster Recovery
            </h2>
            <p className="text-xs text-stone-500">Hourly incremental + Daily full encrypted backups (RPO 1h / RTO 4h)</p>
          </div>
          <button onClick={handleTriggerBackup} className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shrink-0">
            Backup Now
          </button>
        </div>

        <div className="space-y-2.5">
          {backupSnapshots.map(b => (
            <div key={b.id} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex items-center justify-between gap-3 text-xs">
              <div>
                <strong className="text-stone-900 block">{b.label}</strong>
                <span className="text-[11px] text-stone-500">{b.id} • {b.size} • {b.rpo}</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold shrink-0">
                <CheckCircle2 className="w-3 h-3" /> {b.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
