export const adminMenuGroups = [
  {
    title: "Overview & Operations",
    items: [
      { id: "dashboard", path: "/", label: "Dashboard & Analytics", icon: "LayoutDashboard", phase: "MVP", desc: "Real-time school KPIs, fee & admission charts, wing strength & live school pulse." },
      { id: "approvals", path: "/approvals", label: "Approval Queue", icon: "ShieldAlert", phase: "MVP", desc: "Co-sign capacity overrides, back-dated fee month unlocks & RBAC escalations." },
      { id: "fees-payroll", path: "/fees-payroll", label: "Fee Paid/Unpaid & Payroll", icon: "CreditCard", phase: "MVP", desc: "Check every student Fee Paid vs Unpaid Defaulters & every Staff/Teacher Salary Payout status." },
      { id: "school-operations", path: "/all-panels", label: "All Panels & Menu Explorer", icon: "Activity", phase: "MVP", desc: "Inspect every single menu and live data across all 12 operational panels (Parent & Student portals excluded)." }
    ]
  },
  {
    title: "Students & Staff",
    items: [
      { id: "new-admission", path: "/new-admission", label: "New Student Admission", icon: "UserPlus", phase: "MVP", desc: "Direct walk-in/office admission form with instant Admission No. & Student/Parent logins." },
      { id: "all-students", path: "/students", label: "All Students Directory", icon: "Users", phase: "MVP", desc: "View all scholars, filter by class/house/fees, and inspect full 360° student dossier." },
      { id: "staff-credentials", path: "/staff", label: "Staff, Faculty & Panel Access", icon: "UserCog", phase: "MVP", desc: "Unified hiring for Teachers & Dept Staff, 360° directory, and Panel Login Credential issuer." }
    ]
  },
  {
    title: "Academic & Fee Setup",
    items: [
      { id: "school-profile", path: "/school-profile", label: "School Profile & Crest", icon: "Building2", phase: "MVP", desc: "Branding, CBSE 2130849 affiliation, principal signatures & digital seal." },
      { id: "classes-sections", path: "/classes", label: "Classes, Subjects & Houses", icon: "Layers", phase: "MVP", desc: "Classes, Class 11-12 streams, subjects, houses, RTE categories, rooms & period timings." },
      { id: "fee-setup", path: "/fee-setup", label: "Fee Structure & Rules", icon: "IndianRupee", phase: "MVP", desc: "Tuition heads, class slabs, quarterly installments, late fee & concessions." },
      { id: "grading-setup", path: "/grading", label: "Grading Scale Setup", icon: "Award", phase: "MVP", desc: "CBSE grading scales (A1–E), marks percentage ranges & grade points." },
      { id: "calendar", path: "/calendar", label: "Calendar, Holidays & Rollover", icon: "CalendarDays", phase: "MVP", desc: "School holidays list, term calendar, PTM/event dates, month lock & year-end rollover." }
    ]
  },
  {
    title: "Office, Compliance & Estate",
    items: [
      { id: "circulars", path: "/circulars", label: "Circulars & Broadcast", icon: "Megaphone", phase: "MVP", desc: "Bilingual circulars, Push/WhatsApp/DLT SMS broadcasts, polls & alerts." },
      { id: "udise-board", path: "/udise", label: "Registrar, UDISE+ & NOCs", icon: "FileSpreadsheet", phase: "P2", desc: "Statutory registers, UDISE+, APAAR/DigiLocker, RTE quota & Fire NOC vault." },
      { id: "maintenance", path: "/maintenance", label: "Facility & Safety Drills", icon: "Wrench", phase: "P3", desc: "Maintenance SLA tickets, housekeeping logs, fire drills & solar utilities." },
      { id: "alumni", path: "/alumni", label: "Alumni & Career Cell", icon: "GraduationCap", phase: "P3", desc: "Verified alumni directory, senior mentorship matching & reunions." }
    ]
  },
  {
    title: "System Controls",
    items: [
      { id: "roles-access", path: "/roles-access", label: "Roles & Permissions (RBAC)", icon: "KeyRound", phase: "MVP", desc: "Module permissions (View/Edit/Approve/Export), concession caps & child privacy masking." },
      { id: "workflows", path: "/workflows", label: "Approvals & Integrations", icon: "GitBranch", phase: "P2", desc: "Approval chains, Razorpay/SMS/GPS/RFID integrations & custom fields." },
      { id: "data-backup", path: "/data-backup", label: "Bulk Import & Backup", icon: "HardDriveDownload", phase: "P2", desc: "Bulk Excel/CSV student & fee migration validator + encrypted daily backups." },
      { id: "audit-log", path: "/audit-log", label: "Audit Log Viewer", icon: "ScrollText", phase: "MVP", desc: "Immutable trail of every create, edit, fee, marks, or TC action." }
    ]
  }
];
