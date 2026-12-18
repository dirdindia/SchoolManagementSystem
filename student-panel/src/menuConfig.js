export const studentMenuGroups = [
  {
    title: "My Academics (Doc §11)",
    items: [
      { id: "home", label: "Student Home", phase: "MVP", desc: "Today's timetable, homework due, notices, house points & birthdays." },
      { id: "timetable", label: "Timetable & Calendar", phase: "MVP", desc: "Daily/weekly periods, exam datesheet, holidays & PTM calendar." },
      { id: "attendance", label: "Attendance & Leave", phase: "MVP", desc: "Monthly attendance calendar & leave application with parent approval." },
      { id: "homework", label: "Homework & Assignments", phase: "MVP", desc: "View subject tasks, upload PDF/photo submissions & check rubric grades." },
      { id: "lms", label: "Learning Content (LMS)", phase: "P2", desc: "Chapter videos, lecture notes, worksheets & live hybrid classes." },
      { id: "exams", label: "Exams & Results", phase: "MVP", desc: "Datesheet, seat lookup, QR hall ticket & report cards." },
      { id: "library", label: "Library & E-Books", phase: "P2", desc: "Search 35,000+ books, reserve titles & check due dates." },
      { id: "fees", label: "Fees & Receipts (View)", phase: "MVP", desc: "View upcoming fee dues and downloaded receipts (shared with parent)." },
      { id: "notices", label: "Notices & Circulars", phase: "MVP", desc: "Read school circulars and digital acknowledgement." },
      { id: "leave", label: "Leave Application", phase: "MVP", desc: "Apply for medical/planned leave routed to parent & class teacher." }
    ]
  },
  {
    title: "Campus Life & Wellbeing",
    tag: "Includes §20/§23",
    items: [
      { id: "clubs", label: "Clubs, Events & Houses", phase: "P3", desc: "Ashoka House leaderboard, Robotics/MUN clubs & field trips." },
      { id: "canteen", label: "Canteen Menu & Wallet", phase: "P3", desc: "View healthy daily menu, pre-order & track ₹840 RFID wallet." },
      { id: "portfolio", label: "Achievements & Portfolio", phase: "P3", desc: "Digital certificates, badges, Olympiad medals & PDF portfolio." },
      { id: "doubts", label: "Doubts & Discussion", phase: "P3", desc: "Ask topic doubts to teachers/peers in moderated forums." },
      { id: "counselling", label: "Counselling & Safe-Report", phase: "P2", desc: "Book confidential counsellor slot or anonymous anti-bullying help." },
      { id: "career", label: "Career & Mentorship", phase: "P3", desc: "College database, entrance exam calendar & alumni mentor slots." },
      { id: "certificates", label: "Certificates & Digital ID", phase: "P2", desc: "View digital Student ID card & request Bonafide certificate." },
      { id: "transport", label: "Transport & Hostel", phase: "P2", desc: "View Bus #09 route, stop ETA & hostel warden info." }
    ]
  }
];

export const studentAlerts = [
  "Calculus Problem Set 4 due tomorrow at 8:00 AM.",
  "Term-1 Verified Report Card published in Exams & Results.",
  "Library Book 'Concepts of Physics' due in 3 days."
];
