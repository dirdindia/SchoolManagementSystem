export const parentMenuGroups = [
  {
    title: 'Family & Overview',
    items: [
      { id: 'home', path: '/', label: 'Parent Home & Family', icon: 'LayoutDashboard', desc: "All-children summary: attendance, fee dues, homework & quick guardian actions." },
      { id: 'notices', path: '/notices', label: 'Notices & Circulars', icon: 'Megaphone', desc: 'Published school notices, urgent alerts & circulars.' }
    ]
  },
  {
    title: 'Fees & Requests',
    items: [
      { id: 'fees', path: '/fees', label: 'Fees & Online Payments', icon: 'IndianRupee', desc: 'Pay school fees online, view passbook & download official receipts.' },
      { id: 'leave', path: '/leave', label: 'Apply Child Leave', icon: 'FileCheck2', desc: 'Submit planned/medical leave requests for your child and track approval.' },
      { id: 'certificates', path: '/certificates', label: 'Certificates & TC Desk', icon: 'Award', desc: 'Request Bonafide, Character, Fee Paid or Transfer Certificate (TC).' }
    ]
  },
  {
    title: 'Teacher Connect & Safety',
    items: [
      { id: 'messages', path: '/messages', label: 'Messages & Teacher Chat', icon: 'MessageSquare', desc: 'Direct communication thread with your child’s Class Teacher.' },
      { id: 'grievance', path: '/grievance', label: 'Feedback & Grievance', icon: 'LifeBuoy', desc: 'Raise school feedback, transport/facility tickets or anonymous concerns.' },
      { id: 'transport', path: '/transport', label: 'Transport & Emergency', icon: 'Bus', desc: 'Assigned school bus route, guardian mobile & residential address.' }
    ]
  },
  {
    title: 'Child Academic Tracking',
    items: [
      { id: 'attendance', path: '/attendance', label: 'Attendance Register', icon: 'UserCheck', desc: 'Daily class attendance calendar & monthly percentage.' },
      { id: 'homework', path: '/homework', label: 'Homework & Diary', icon: 'BookOpen', desc: 'Teacher-assigned homework tasks & due dates.' },
      { id: 'timetable', path: '/timetable', label: 'Timetable & Holidays', icon: 'CalendarDays', desc: 'Weekly periods, subject teachers & official holiday calendar.' },
      { id: 'exams', path: '/exams', label: 'Grading Scale & Exams', icon: 'Award', desc: 'Official CBSE grading rules, marks ranges & grade points.' },
      { id: 'id-card', path: '/id-card', label: 'Child Profile & ID Card', icon: 'BadgeCheck', desc: 'Update guardian/emergency details, view ID Card & Parent Portal password.' },
      { id: 'library', path: '/library', label: 'Library & Issued Books', icon: 'Library', desc: 'Issued books & due dates once Library module launches.' }
    ]
  }
];
