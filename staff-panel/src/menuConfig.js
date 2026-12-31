export const staffMenuGroups = [
  {
    title: 'Overview & Desk',
    items: [
      { id: 'dashboard', path: '/', label: 'Teacher Dashboard', icon: 'LayoutDashboard', desc: "Today's teaching periods, attendance pulse & pending leave approvals." },
      { id: 'notices', path: '/notices', label: 'Staff & School Notices', icon: 'Megaphone', desc: 'Published circulars & staff announcements.' }
    ]
  },
  {
    title: 'Teaching & Classroom',
    items: [
      { id: 'timetable', path: '/timetable', label: 'My Timetable & Holidays', icon: 'CalendarDays', desc: 'Assigned weekly classes, bell slots & official FY holiday list.' },
      { id: 'attendance', path: '/attendance', label: 'Attendance Marker', icon: 'UserCheck', desc: 'Daily Roll Call & subject/period-wise student attendance marker.' },
      { id: 'homework', path: '/homework', label: 'Homework & Diary', icon: 'BookOpen', desc: 'Assign class homework with due dates (auto-notifies students).' }
    ]
  },
  {
    title: 'Students & Leave Desk',
    items: [
      { id: 'class-teacher', path: '/class-teacher', label: 'Student Leave Approvals', icon: 'FileCheck2', desc: 'Review & approve/reject student medical or planned leave requests.' },
      { id: 'parent-messages', path: '/parent-messages', label: 'Parent Messages', icon: 'MessageSquare', desc: 'Respond to guardian queries & PTM messages from Parent Portal.' },
      { id: 'student-profiles', path: '/students', label: 'Class Students Directory', icon: 'Users', desc: 'Search students by Class/Section, roll number & guardian contact.' }
    ]
  },
  {
    title: 'Payroll & Self Service',
    items: [
      { id: 'my-leaves', path: '/my-leaves', label: 'My Leave Requests', icon: 'CalendarCheck2', desc: 'Apply for Casual, Medical or Duty leave & track Principal/HR status.' },
      { id: 'salary', path: '/salary', label: 'My Salary & Payslips', icon: 'Banknote', desc: 'View monthly salary disbursements & print payslips.' },
      { id: 'profile', path: '/profile', label: 'My Profile & Password', icon: 'BadgeCheck', desc: 'Your teacher credentials, EMP code & portal password settings.' }
    ]
  },
  {
    title: 'Upcoming Teaching Modules',
    items: [
      { id: 'gradebook', path: '/gradebook', label: 'Gradebook & Marks Entry', icon: 'Award', desc: 'Term exam marks entry & co-scholastic grading once Exam Panel launches.' },
      { id: 'lms', path: '/lms', label: 'Learning Content (LMS)', icon: 'Video', desc: 'Chapter study notes, video uploads & quizzes.' },
      { id: 'houses', path: '/houses', label: 'Clubs & House Points', icon: 'Trophy', desc: 'House merit points & co-curricular club tracking.' }
    ]
  }
];
