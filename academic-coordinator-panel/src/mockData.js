export const schoolDetails = {
  name: "Gurukul International School",
  coordinator: "Prof. Sunita Narayanan (Academic Head)",
  academicYear: "2026-27"
};

export const initialSubstitutions = [
  {
    id: "SUB-01",
    absentTeacher: "Mr. Vivek Deshmukh",
    period: "Period 3 (10:15 - 11:00 AM)",
    className: "XI-A (Chemistry Lab 2)",
    reason: "Medical Leave (Approved via HR)",
    suggestedSubstitute: "Dr. Shalini Mukherji (Free • Science Dept)",
    assignedTo: null
  },
  {
    id: "SUB-02",
    absentTeacher: "Ms. Ritu Khanna",
    period: "Period 5 (12:00 - 12:45 PM)",
    className: "VIII-B (Mathematics)",
    reason: "CBSE Workshop Duty",
    suggestedSubstitute: "Mrs. Meenakshi Raman (Free • Maths Dept)",
    assignedTo: null
  },
  {
    id: "SUB-03",
    absentTeacher: "Mr. Vivek Deshmukh",
    period: "Period 6 (01:15 - 02:00 PM)",
    className: "X-A (Chemistry)",
    reason: "Medical Leave (Approved via HR)",
    suggestedSubstitute: "Mr. Ankur Bhatia (Free • Lab Coordinator)",
    assignedTo: null
  }
];

export const timetableSample = [
  { period: "P1 (08:15)", xA: "Physics • Dr. S. Mukherji", xB: "Maths • Mrs. M. Raman", xiSci: "English • Prof. C. Vance" },
  { period: "P2 (09:00)", xA: "Maths • Mrs. M. Raman", xB: "Hindi • Dr. R. Tiwari", xiSci: "Physics Lab (Double) • Dr. S. Mukherji" },
  { period: "P3 (10:15)", xA: "CS / Python • Mr. A. Verma", xB: "Science • Ms. K. Bose", xiSci: "Chemistry • Substitution Pending" },
  { period: "P4 (11:00)", xA: "English • Prof. C. Vance", xB: "Social Sci • Ms. N. Rao", xiSci: "Calculus • Mrs. M. Raman" }
];

export const syllabusProgress = [
  { id: 1, className: "XII Science", subject: "Physics", planned: 88, actual: 90, status: "On Track", teacher: "Dr. Shalini Mukherji" },
  { id: 2, className: "X CBSE", subject: "Mathematics", planned: 85, actual: 86, status: "On Track", teacher: "Mrs. Meenakshi Raman" },
  { id: 3, className: "IX-B", subject: "Social Science", planned: 80, actual: 71, status: "Lag Alert (-9%)", teacher: "Ms. Niharika Rao" },
  { id: 4, className: "XI Commerce", subject: "Accountancy", planned: 82, actual: 84, status: "On Track", teacher: "Mr. Sanjay Goel" }
];

export const lessonPlans = [
  { id: "LP-301", teacher: "Dr. Shalini Mukherji", topic: "Electromagnetic Induction & Lenz's Law", wing: "XII-A", status: "Pending Review" },
  { id: "LP-302", teacher: "Prof. Christopher Vance", topic: "MUN Debate Prep & Persuasive Rhetoric", wing: "X-A", status: "Approved" },
  { id: "LP-303", teacher: "Ms. Niharika Rao", topic: "Constitutional Design & Civics", wing: "IX-B", status: "Pending Review" }
];
