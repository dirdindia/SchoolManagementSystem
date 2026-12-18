export const libraryMenuGroups = [
  {
    title: "Library Operations (Doc §14)",
    items: [
      { id: "dashboard", label: "Library Dashboard", phase: "P2", desc: "Issues today, overdue returns, popular books & fine collection." },
      { id: "catalogue", label: "Catalogue & Barcode", phase: "P2", desc: "35,000+ books, Dewey call numbers, ISBN lookup & rack locations." },
      { id: "acquisition", label: "Acquisition & Requests", phase: "P2", desc: "Teacher/student book requests, PO to Inventory & accessioning." },
      { id: "members", label: "Members & Borrowing Limits", phase: "P2", desc: "Student/teacher card limits, class corners & clearance status." },
      { id: "issue-return", label: "Issue & Return Desk", phase: "P2", desc: "Scan member card & ISBN barcode; holiday-aware due dates." },
      { id: "reservations", label: "Reservations & Renewals", phase: "P2", desc: "Hold unavailable titles & trigger pickup alerts on return." },
      { id: "fines", label: "Fines & Dues Clearance", phase: "P2", desc: "Auto-calculate overdue fines with role-based waiver limits." },
      { id: "reading", label: "Reading Challenges", phase: "P3", desc: "House reading leaderboards, student reviews & book fairs." },
      { id: "e-library", label: "E-Library & JSTOR", phase: "P3", desc: "Digital PDFs, audiobooks, JSTOR/IEEE access & DRM controls." },
      { id: "audit", label: "Shelf Stock Verification", phase: "P3", desc: "Handheld barcode shelf audit & missing/damaged reconciliation." },
      { id: "reports", label: "Library Reports", phase: "P2", desc: "Accession register, overdue list, circulation & barcode labels." }
    ]
  }
];

export const libraryAlerts = [
  "14 Books overdue >7 days (Reminders pushed to students/parents).",
  "2 Reserved titles returned and ready for hold pickup.",
  "Annual Shelf Verification scheduled for Reference Wing on 21 Dec."
];
