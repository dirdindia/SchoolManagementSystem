export const coordinatorMenuGroups = [
  {
    title: "Academic Coordination (Doc §8)",
    items: [
      { id: "dashboard", label: "Academic Dashboard", phase: "MVP", desc: "Syllabus coverage, timetable clashes, substitution queue & teacher workload." },
      { id: "curriculum", label: "Curriculum Planner", phase: "MVP", desc: "Chapters, competencies, periods required & assessment mapping." },
      { id: "calendar", label: "Academic Calendar", phase: "MVP", desc: "Terms, periodic assessments, olympiads & academic activities." },
      { id: "timetable", label: "Timetable Generator", phase: "MVP", desc: "Auto-generate clash-free class/teacher/room schedules with drag-drop edit." },
      { id: "substitutions", label: "Substitution Manager", phase: "MVP", desc: "Cover absent teachers using ranked free-period subject matches." },
      { id: "lesson-plans", label: "Lesson Plan Review", phase: "P2", desc: "Review weekly teacher unit plans, share feedback & approve." },
      { id: "syllabus", label: "Syllabus Tracker", phase: "P2", desc: "Compare actual vs planned chapter progress with lag alerts." },
      { id: "resources", label: "Resource Library", phase: "P2", desc: "Curated worksheets, question banks & presentations shared across faculty." },
      { id: "remedial", label: "Remedial & Enrichment", phase: "P2", desc: "Support groups for weak learners & Olympiad talent tracks." },
      { id: "workload", label: "Teacher Workload", phase: "MVP", desc: "Weekly periods, substitution count & co-curricular duty fairness." },
      { id: "co-teaching", label: "Co-teaching & Combined", phase: "P3", desc: "Split/combined elective batches & dual-teacher class arrangements." }
    ]
  }
];

export const coordinatorAlerts = [
  "3 uncovered periods today due to approved medical/workshop leave.",
  "Class IX-B Social Science lagging planned syllabus by -9%.",
  "2 weekly lesson plans awaiting coordinator approval."
];
