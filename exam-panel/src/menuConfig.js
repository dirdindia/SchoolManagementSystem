export const examMenuGroups = [
  {
    title: "Examination & Results (Doc §10)",
    items: [
      { id: "dashboard", label: "Exam Dashboard", phase: "MVP", desc: "Exams in progress, marks submission completion & pending moderation." },
      { id: "exam-setup", label: "Exam Setup", phase: "MVP", desc: "Define terms, periodic tests, practicals, max/pass marks & scaling." },
      { id: "datesheet", label: "Datesheet Builder", phase: "MVP", desc: "Select classes, subjects, shifts with elective clash detection." },
      { id: "seating", label: "Seating & Rooms", phase: "P2", desc: "Room bench plans & alternate class mixing algorithm." },
      { id: "hall-tickets", label: "Hall Tickets / Admit Cards", phase: "MVP", desc: "Generate QR hall tickets with fee/attendance eligibility check." },
      { id: "invigilation", label: "Invigilation Duty", phase: "P2", desc: "Fair invigilator roster with no self-class invigilation rule." },
      { id: "paper-vault", label: "Question Paper Vault", phase: "P2", desc: "Encrypted Set A/B/C vault with moderator approval & time-lock." },
      { id: "marks-control", label: "Marks Entry Control", phase: "MVP", desc: "Open/lock teacher marks entry windows & track completion." },
      { id: "moderation", label: "Moderation & Grace", phase: "MVP", desc: "Subject distribution review, scaling & up-to-5 grace marks audit." },
      { id: "results", label: "Result Processing", phase: "MVP", desc: "Totals, CBSE/ICSE weightage, CGPA, ranks & compartment list." },
      { id: "report-cards", label: "Report Card Designer", phase: "MVP", desc: "NEP 360° Holistic Progress Cards, PDFs with Principal digital sign." },
      { id: "reeval", label: "Re-evaluation & Supp.", phase: "P2", desc: "Parent re-checking applications, examiner review & supplementary exams." },
      { id: "coscholastic", label: "Co-scholastic & Holistic", phase: "P2", desc: "Life skills, attitude, art, music, sports & portfolio rubrics." },
      { id: "board-loc", label: "Board Exam & LOC", phase: "P2", desc: "Class IX-XII CBSE LOC registration, practical marks & board imports." },
      { id: "analytics", label: "Exam Analytics", phase: "P2", desc: "Item analysis, learning outcome heatmaps & YoY cohort trends." }
    ]
  }
];

export const examAlerts = [
  "Unit Test-2 Marks Entry Window closes tomorrow at 5:00 PM.",
  "Question Paper Set B for Class XII Physics pending moderator sign-off.",
  "420 Hall Tickets ready for Term-2 Examination."
];
