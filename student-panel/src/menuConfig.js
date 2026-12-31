export const studentMenuGroups = [
  {
    title: 'Overview & Desk',
    items: [
      { id: 'home', path: '/', label: 'Student Home', icon: 'LayoutDashboard', desc: "Today's timetable, fee balance, notices & school session overview." },
      { id: 'notices', path: '/notices', label: 'Notices & Circulars', icon: 'Megaphone', desc: 'Published school notices, urgent alerts & circulars.' }
    ]
  },
  {
    title: 'Academics & Learning',
    items: [
      { id: 'timetable', path: '/timetable', label: 'Timetable & Holidays', icon: 'CalendarDays', desc: 'Class weekly periods, subject teachers & official holiday calendar.' },
      { id: 'attendance', path: '/attendance', label: 'Attendance Register', icon: 'UserCheck', desc: 'Daily class attendance calendar & percentage from Teacher desk.' },
      { id: 'homework', path: '/homework', label: 'Homework & Assignments', icon: 'BookOpen', desc: 'Teacher-assigned homework & due dates.' },
      { id: 'lms', path: '/lms', label: 'Learning Content (LMS)', icon: 'Video', desc: 'Recorded video lectures, notes & digital study packs.' }
    ]
  },
  {
    title: 'Exams & Library',
    items: [
      { id: 'exams', path: '/exams', label: 'Grading Scale & Exams', icon: 'Award', desc: 'Official school CBSE grading rules, marks ranges & grade points.' },
      { id: 'library', path: '/library', label: 'Library & Issued Books', icon: 'Library', desc: 'Issued books due dates & 35k catalogue reservation.' }
    ]
  },
  {
    title: 'Fees, Transport & Leave',
    items: [
      { id: 'fees', path: '/fees', label: 'Fees, Receipts & Passbook', icon: 'IndianRupee', desc: 'Installment status, chronological fee passbook & printable receipts.' },
      { id: 'leave', path: '/leave', label: 'Leave Application', icon: 'FileCheck2', desc: 'Submit planned/medical leave requests and track approval status.' },
      { id: 'transport', path: '/transport', label: 'Transport & Commute', icon: 'Bus', desc: 'Assigned school bus route/commute mode & emergency contacts.' }
    ]
  },
  {
    title: 'Identity & Campus Life',
    items: [
      { id: 'certificates', path: '/id-card', label: 'My Profile & ID Card', icon: 'BadgeCheck', desc: 'Tab-wise student profile update, printable Identity Card & password settings.' },
      { id: 'certificate-requests', path: '/certificates', label: 'Certificates & TC Desk', icon: 'FileCheck2', desc: 'Apply for Bonafide, Character, Fee Paid or Transfer Certificate (TC) & download issued copies.' },
      { id: 'clubs', path: '/clubs', label: 'Clubs & Canteen', icon: 'Trophy', desc: 'School clubs, house leaderboard & RFID canteen wallet.' }
    ]
  }
];
