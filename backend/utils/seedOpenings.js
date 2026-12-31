const { JobOpening } = require('../models/staff/JobOpening');

const DEFAULT_OPENINGS = [
  {
    role: 'teacher',
    title: 'Teaching Faculty (PGT / TGT / PRT / AI / Sports)',
    shortTitle: 'Teaching Faculty',
    category: 'Teaching Faculty',
    department: 'Academics & Co-Curricular',
    experience: '2 - 10 Years',
    qualification: 'B.Ed / M.Sc / M.A + CTET / STET',
    highlights: ['CBSE Curriculum', 'Smart Classrooms & ATL Lab', 'Academic Mentorship'],
    isOpen: true,
    openingsCount: 6,
    urgent: true
  },
  {
    role: 'principal',
    title: 'Principal & Executive Academic Leadership',
    shortTitle: 'Principal / Vice Principal',
    category: 'Leadership',
    department: 'Executive Leadership',
    experience: '10+ Years Leadership',
    qualification: 'Ph.D / Post Graduate + M.Ed',
    highlights: ['School Strategy & CBSE LOC', 'NEP 2020 Implementation', 'Board Governance'],
    isOpen: false,
    openingsCount: 0,
    urgent: false
  },
  {
    role: 'coordinator',
    title: 'Academic Coordinator & Timetable Lead',
    shortTitle: 'Academic Coordinator',
    category: 'Leadership',
    department: 'Curriculum & Timetable Cell',
    experience: '5+ Years',
    qualification: 'Post Graduate + B.Ed',
    highlights: ['Syllabus Pacing', 'Faculty Workload & Substitutions', 'Pedagogy Reviews'],
    isOpen: true,
    openingsCount: 2,
    urgent: false
  },
  {
    role: 'reception',
    title: 'Front Office Executive & Admissions Counsellor',
    shortTitle: 'Front Office & Reception',
    category: 'Operations & Support',
    department: 'Admissions CRM & Gate Security',
    experience: '1 - 5 Years',
    qualification: 'Graduate + Fluent Communication',
    highlights: ['Parent Enquiry CRM', 'Campus Tours', 'Visitor & Gate Pass Desk'],
    isOpen: true,
    openingsCount: 2,
    urgent: false
  },
  {
    role: 'exam_controller',
    title: 'Examination Controller & Assessment Specialist',
    shortTitle: 'Exam Controller',
    category: 'Operations & Support',
    department: 'CBSE Examination Cell',
    experience: '4+ Years',
    qualification: 'Graduate / Post Graduate',
    highlights: ['CBSE LOC & Admit Cards', 'Moderation & Results', 'NEP Report Cards'],
    isOpen: false,
    openingsCount: 0,
    urgent: false
  },
  {
    role: 'accountant',
    title: 'School Accountant & Fee Bursar',
    shortTitle: 'Accountant & Finance',
    category: 'Operations & Support',
    department: 'Finance, Fee Desk & Ledger',
    experience: '3+ Years',
    qualification: 'B.Com / M.Com / CA Inter',
    highlights: ['Fee Ledger & Reconciliation', 'Razorpay & GST Audit', 'Vendor Payouts'],
    isOpen: true,
    openingsCount: 1,
    urgent: false
  },
  {
    role: 'librarian',
    title: 'Librarian & Digital Research Archivist',
    shortTitle: 'Librarian',
    category: 'Operations & Support',
    department: 'Central Library & Digital Archive',
    experience: '2+ Years',
    qualification: 'B.Lib.Sc / M.Lib.Sc',
    highlights: ['35,000+ Volume Catalog', 'RFID Issue Desk', 'JSTOR & Reading Programs'],
    isOpen: true,
    openingsCount: 1,
    urgent: false
  },
  {
    role: 'transport',
    title: 'Fleet Transport Supervisor / Driver / Safety Staff',
    shortTitle: 'Transport & Fleet Safety',
    category: 'Operations & Support',
    department: 'Fleet Transport & GPS Safety',
    experience: '3+ Years',
    qualification: 'Heavy Commercial License / Fleet Ops',
    highlights: ['GPS Route Operations', 'RFID Boarding Safety', 'Mandatory Police & Medical Fit'],
    isOpen: false,
    openingsCount: 0,
    urgent: false
  },
  {
    role: 'hostel',
    title: 'Residential Hostel Warden & Boarding Mess Lead',
    shortTitle: 'Hostel Warden & Mess',
    category: 'Operations & Support',
    department: 'Residential Boarding',
    experience: '3+ Years',
    qualification: 'Graduate + Residential Experience',
    highlights: ['Student Residential Care', 'Evening Prep & Attendance', 'Nutrition & Hygiene'],
    isOpen: false,
    openingsCount: 0,
    urgent: false
  },
  {
    role: 'inventory',
    title: 'Inventory, Procurement & Asset Store Keeper',
    shortTitle: 'Inventory & Store',
    category: 'Operations & Support',
    department: 'Procurement & Asset Store',
    experience: '2+ Years',
    qualification: 'Graduate / Diploma in Supply Ops',
    highlights: ['Lab & Uniform Stock', 'Purchase Orders & Quotes', 'Campus Asset Tracking'],
    isOpen: false,
    openingsCount: 0,
    urgent: false
  },
  {
    role: 'hr',
    title: 'HR, Recruitment & Statutory Payroll Executive',
    shortTitle: 'HR & Payroll',
    category: 'Leadership',
    department: 'HR & Compliance',
    experience: '3+ Years',
    qualification: 'MBA HR / MSW / Graduate',
    highlights: ['Staff Onboarding & EPF/ESI', 'POCSO & Police Compliance', 'Monthly Payroll Run'],
    isOpen: true,
    openingsCount: 1,
    urgent: false
  },
  {
    role: 'health',
    title: 'Campus Nurse, Child Counsellor & Special Educator',
    shortTitle: 'Infirmary & Counsellor',
    category: 'Operations & Support',
    department: 'Infirmary, Counselling & IEP Care',
    experience: '2+ Years',
    qualification: 'B.Sc Nursing / M.A. Psychology / RCI',
    highlights: ['Campus Sick Bay Care', 'Allergy & Health Profiling', 'Student Wellbeing & IEP'],
    isOpen: false,
    openingsCount: 0,
    urgent: false
  },
  {
    role: 'admin',
    title: 'School Administration & ERP Systems Executive',
    shortTitle: 'Admin & Campus IT',
    category: 'Leadership',
    department: 'Institutional Administration & IT',
    experience: '2+ Years',
    qualification: 'B.Tech / BCA / MBA',
    highlights: ['Campus Digital Operations', 'Statutory UDISE+ Reporting', 'Role Governance Support'],
    isOpen: false,
    openingsCount: 0,
    urgent: false
  }
];

async function seedJobOpenings() {
  const ops = DEFAULT_OPENINGS.map((item) => ({
    updateOne: {
      filter: { role: item.role },
      update: { $setOnInsert: item },
      upsert: true
    }
  }));

  await JobOpening.bulkWrite(ops, { ordered: false });
}

module.exports = { seedJobOpenings, DEFAULT_OPENINGS };
