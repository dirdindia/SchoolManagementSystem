export const staffMenuGroups = [
  {
    title: "Teacher & Class Desk (Doc §9)",
    items: [
      { id: "dashboard", label: "Teacher Dashboard", phase: "MVP", desc: "Today's periods, pending attendance, homework review & substitution duties." },
      { id: "timetable", label: "My Timetable", phase: "MVP", desc: "Personal daily & weekly teaching timetable and room locations." },
      { id: "attendance", label: "Attendance Marker (Daily & Lab)", phase: "MVP", desc: "1st Period Daily Roll Call + Computer Lab / Subject Period-wise attendance with bunk alerts." },
      { id: "lesson-plans", label: "Lesson Plans & Syllabus", phase: "MVP", desc: "Submit weekly lesson plans and mark curriculum chapters complete." },
      { id: "lms", label: "Learning Content (LMS)", phase: "P2", desc: "Upload lecture notes, videos, graded rubrics & topic quizzes." },
      { id: "homework", label: "Homework & Diary", phase: "MVP", desc: "Assign homework with due dates, attachments & parent acknowledgement." },
      { id: "gradebook", label: "Gradebook & Marks Entry", phase: "MVP", desc: "Enter term marks, practicals & co-scholastic grades within window." },
      { id: "question-paper", label: "Question Paper & Tests", phase: "P2", desc: "Create papers with blueprint and upload to encrypted Exam Vault." },
      { id: "student-profiles", label: "Student 360 Profiles", phase: "MVP", desc: "View marks trends, IEP learning flags & discreet medical/allergy chips." },
      { id: "remarks", label: "Remarks & Behaviour", phase: "MVP", desc: "Log positive merits, behaviour notes or counselling referrals." },
      { id: "parent-comm", label: "Parent Communication", phase: "MVP", desc: "Controlled messaging within school quiet hours with read receipts." },
      { id: "ptm", label: "PTM Scheduler", phase: "P2", desc: "Set parent-teacher meeting slots & record action notes." },
      { id: "leave-duties", label: "Leave & Duty Roster", phase: "MVP", desc: "Apply leave with substitution trigger & view assembly/exam duties." },
      { id: "class-teacher", label: "Class Teacher Desk", phase: "MVP", desc: "Approve student leaves, holistic report remarks & trip consents." },
      { id: "live-classes", label: "Live Hybrid Classes", phase: "P3", desc: "Host online sessions with auto attendance & shared whiteboards." },
      { id: "cpd", label: "Professional Development", phase: "P3", desc: "Log teacher CPD workshop hours and CBSE training certificates." }
    ]
  },
  {
    title: "Co-curricular & Houses",
    tag: "Merged §20",
    items: [
      { id: "houses", label: "House System & Points", phase: "P3", desc: "Award/deduct house points for sports, academics & discipline." },
      { id: "clubs", label: "Clubs & Societies", phase: "P3", desc: "Manage Robotics, MUN, Debate & Eco clubs with attendance & showcases." },
      { id: "sports", label: "Sports Fixtures & Teams", phase: "P3", desc: "Team trials, inter-school tournaments & NIS coach schedules." },
      { id: "field-trips", label: "Field Trips & Consents", phase: "P3", desc: "Excursion checklists, parent e-consents & bus headcount logs." },
      { id: "volunteering", label: "Volunteering & Community", phase: "P3", desc: "Verify student SEWA / social service hours and reflections." }
    ]
  }
];

export const staffAlerts = [
  "Marks Entry Window for Unit Test-2 closes in 24 hours.",
  "Substitution accepted: Period 3 XI-A Chemistry Lab.",
  "2 Parent PTM slots booked for Saturday 10:30 AM."
];
