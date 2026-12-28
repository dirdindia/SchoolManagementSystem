export const studentMenuGroups = [
  {
    title: 'Overview & Desk',
    items: [
      { id: 'home', label: 'Student Home', icon: 'LayoutDashboard', desc: "Today's timetable, fee balance, notices & school session overview." },
      { id: 'notices', label: 'Notices & Circulars', icon: 'Megaphone', desc: 'Published school notices, urgent alerts & circulars.' }
    ]
  },
  {
    title: 'Academics & Learning',
    items: [
      { id: 'timetable', label: 'Timetable & Holidays', icon: 'CalendarDays', desc: 'Class weekly periods, subject teachers & official holiday calendar.' },
      { id: 'attendance', label: 'Attendance Register', icon: 'UserCheck', desc: 'Daily class attendance calendar once Teacher attendance marking is enabled.' },
      { id: 'homework', label: 'Homework & Assignments', icon: 'BookOpen', desc: 'Teacher-assigned homework & PDF submission uploads.' },
      { id: 'lms', label: 'Learning Content (LMS)', icon: 'Video', desc: 'Recorded video lectures, notes & digital study packs.' }
    ]
  },
  {
    title: 'Exams & Library',
    items: [
      { id: 'exams', label: 'Grading Scale & Exams', icon: 'Award', desc: 'Official school CBSE grading rules, marks ranges & grade points.' },
      { id: 'library', label: 'Library & Issued Books', icon: 'Library', desc: 'Issued books due dates & 35k catalogue reservation.' }
    ]
  },
  {
    title: 'Fees, Transport & Leave',
    items: [
      { id: 'fees', label: 'Fees, Receipts & Passbook', icon: 'IndianRupee', desc: 'Installment status, chronological fee passbook & printable receipts.' },
      { id: 'leave', label: 'Leave Application', icon: 'FileCheck2', desc: 'Submit planned/medical leave requests and track approval status.' },
      { id: 'transport', label: 'Transport & Commute', icon: 'Bus', desc: 'Assigned school bus route/commute mode & emergency contacts.' }
    ]
  },
  {
    title: 'Identity & Campus Life',
    items: [
      { id: 'certificates', label: 'Digital ID & Password', icon: 'BadgeCheck', desc: 'Printable official Student Identity Card & portal password settings.' },
      { id: 'clubs', label: 'Clubs & Canteen', icon: 'Trophy', desc: 'School clubs, house leaderboard & RFID canteen wallet.' }
    ]
  }
];
