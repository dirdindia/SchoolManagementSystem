export const parentMenuGroups = [
  {
    title: "Child Tracking (Doc §12)",
    items: [
      { id: "home", label: "Parent Home & Switcher", phase: "MVP", desc: "Multi-child summary: attendance today, homework, fee status & live bus." },
      { id: "child-profile", label: "Child Profile & Locker", phase: "MVP", desc: "Documents, emergency contacts & address/mobile update requests." },
      { id: "attendance", label: "Attendance & Leave", phase: "MVP", desc: "Calendar view, instant absent alert & leave/medical upload." },
      { id: "homework", label: "Timetable & Homework", phase: "MVP", desc: "Daily timetable, homework tasks & digital diary acknowledgement." },
      { id: "progress", label: "Academic Progress", phase: "MVP", desc: "Exam schedule, marks trend charts & NEP holistic report cards." },
      { id: "fees", label: "Fees & Online Payments", phase: "MVP", desc: "Pay via UPI/Card/e-mandate, sibling billing & tax fee certificates." }
    ]
  },
  {
    title: "Safety, School & Services",
    items: [
      { id: "messages", label: "Messages & Teacher Chat", phase: "MVP", desc: "Threaded chat with class teacher, coordinator & accounts desk." },
      { id: "ptm", label: "PTM & Online Meetings", phase: "P2", desc: "Book parent-teacher meeting slots & view action points." },
      { id: "circulars", label: "Circulars & Notices", phase: "MVP", desc: "Read bilingual school notices, reply to polls & acknowledge." },
      { id: "transport", label: "Live Bus GPS Tracking", phase: "P2", desc: "Live map, pickup ETA, 2-stop alert & RFID boarding confirmation." },
      { id: "health", label: "Health & Medical Consents", phase: "P2", desc: "Update allergies, vaccinations, sick-room alerts & trip consents." },
      { id: "gate-pass", label: "Gate Pass & Pick-up Auth", phase: "MVP", desc: "Manage authorised pick-up photos, 1-day temp pass & exit OTP." },
      { id: "events", label: "Events, Clubs & Trips", phase: "P2", desc: "E-sign excursion consents, register for events & volunteer." },
      { id: "canteen", label: "Canteen Wallet & Limits", phase: "P3", desc: "Top up student RFID wallet, set ₹150 daily cap & block allergens." },
      { id: "library", label: "Library & Borrowed Books", phase: "P3", desc: "Track issued books, due dates & reading challenge progress." },
      { id: "documents", label: "Certificates & TC Request", phase: "MVP", desc: "Request Bonafide / TC and download QR-verified certificates." },
      { id: "grievance", label: "Feedback & Grievance", phase: "P2", desc: "Raise categorized tickets, track SLA & anonymous safety report." },
      { id: "settings", label: "Settings & Privacy", phase: "MVP", desc: "Language preference (EN/HI), DPDP consent & notification controls." }
    ]
  }
];

export const parentAlerts = [
  "Bus-09 arrived at Vasant Kunj Gate 1 (8:04 AM) — Aarav boarded safely.",
  "Term 3 Tuition Installment (₹38,250) due on 15 Dec 2026.",
  "Winter Uniform & PTM Circular ready for acknowledgement."
];
