export const PANEL_ROLE_CATALOG = [
  { role: 'teacher', panelName: 'Teacher & Co-Curricular', shortPanel: 'Teacher', category: 'Teaching Faculty', defaultDept: 'Science', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { role: 'principal', panelName: 'Principal & Executive MIS', shortPanel: 'Principal', category: 'Leadership', defaultDept: 'Leadership & MIS', badge: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { role: 'coordinator', panelName: 'Academic Coordinator & Timetable', shortPanel: 'Academics', category: 'Leadership', defaultDept: 'Academic Cell', badge: 'bg-violet-50 text-violet-800 border-violet-200' },
  { role: 'reception', panelName: 'Front Office, CRM & Gate Security', shortPanel: 'Reception', category: 'Non-Teaching & Ops', defaultDept: 'Front Office', badge: 'bg-sky-50 text-sky-800 border-sky-200' },
  { role: 'exam_controller', panelName: 'Exam Controller & CBSE Cell', shortPanel: 'Exams', category: 'Non-Teaching & Ops', defaultDept: 'Examination Cell', badge: 'bg-purple-50 text-purple-800 border-purple-200' },
  { role: 'accountant', panelName: 'Accounts, Fees & Financial Ledger', shortPanel: 'Accounts', category: 'Non-Teaching & Ops', defaultDept: 'Finance & Accounts', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  { role: 'librarian', panelName: 'Central Library & Archive', shortPanel: 'Library', category: 'Non-Teaching & Ops', defaultDept: 'Central Library', badge: 'bg-teal-50 text-teal-800 border-teal-200' },
  { role: 'transport', panelName: 'Fleet Transport & GPS Safety', shortPanel: 'Transport', category: 'Non-Teaching & Ops', defaultDept: 'Transport Fleet', badge: 'bg-orange-50 text-orange-800 border-orange-200' },
  { role: 'hostel', panelName: 'Residential Hostel & Mess', shortPanel: 'Hostel', category: 'Non-Teaching & Ops', defaultDept: 'Hostel & Boarding', badge: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
  { role: 'inventory', panelName: 'Inventory, Purchase & Store', shortPanel: 'Inventory', category: 'Non-Teaching & Ops', defaultDept: 'Asset & Store', badge: 'bg-stone-100 text-stone-800 border-stone-300' },
  { role: 'hr', panelName: 'HR, Staff Register & Payroll', shortPanel: 'HR & Payroll', category: 'Leadership', defaultDept: 'HR & Compliance', badge: 'bg-rose-50 text-rose-800 border-rose-200' },
  { role: 'health', panelName: 'Infirmary, Counselling & IEP', shortPanel: 'Health', category: 'Non-Teaching & Ops', defaultDept: 'Campus Infirmary', badge: 'bg-lime-50 text-lime-800 border-lime-200' },
  { role: 'admin', panelName: 'School Super Admin / Sub-Admin', shortPanel: 'Admin', category: 'Leadership', defaultDept: 'IT & Administration', badge: 'bg-[#0F2A26] text-teal-200 border-[#0F2A26]' }
];

export const ROLE_CATALOG_MAP = Object.fromEntries(
  PANEL_ROLE_CATALOG.map((item) => [item.role, item])
);

export function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `Gis@${suffix}`;
}
