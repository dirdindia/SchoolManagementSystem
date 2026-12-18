export const hrMenuGroups = [
  {
    title: "HR & People (Doc §18)",
    items: [
      { id: "dashboard", label: "HR Dashboard", phase: "P2", desc: "Headcount (262), daily staff attendance, leaves & compliance alerts." },
      { id: "staff-master", label: "Staff Master", phase: "P2", desc: "Personal, B.Ed/CTET, Aadhaar/PAN/UAN & police verification vault." },
      { id: "recruitment", label: "Recruitment Pipeline", phase: "P2", desc: "Vacancies, demo class evaluations, BGV & offer letters." },
      { id: "onboarding", label: "Onboarding & Exit", phase: "P2", desc: "ID card, email, POCSO acknowledgement & clearance checklists." },
      { id: "attendance", label: "Staff Attendance Register", phase: "P2", desc: "Manual staff roll call, portal self check-in sync, late/half-day & substitution link." },
      { id: "roster", label: "Shift & Duty Roster", phase: "P2", desc: "Teaching, security, driver shifts & substitution triggers." },
      { id: "leaves", label: "Leave Management", phase: "P2", desc: "CL, EL, SL, maternity accruals & Coordinator substitution link." },
      { id: "payroll", label: "Payroll & Payslips", phase: "P2", desc: "Salary structure, attendance deductions, arrears & bank NEFT advice." },
      { id: "statutory", label: "PF, ESI, TDS & Form 16", phase: "P2", desc: "Monthly PF ECR, ESI challans, TDS returns & gratuity." },
      { id: "credentials", label: "Credentials & POCSO", phase: "P2", desc: "Mandatory POCSO, first-aid, fire safety & CTET validity alerts." },
      { id: "appraisal", label: "Performance & Appraisal", phase: "P3", desc: "Goals, observation inputs, Principal review & increment letters." },
      { id: "training", label: "Training & CPD", phase: "P3", desc: "Workshop hours, CBSE capacity-building logs & certificates." },
      { id: "self-service", label: "Staff Self-Service", phase: "P2", desc: "Download payslips, apply leave & request experience letters." },
      { id: "welfare", label: "Staff Loans & Welfare", phase: "P3", desc: "Staff salary advances, medical benefits & fee-ward waivers." }
    ]
  }
];

export const hrAlerts = [
  "Driver EMP-0103 Police Verification expires in 12 days (Roster block warning).",
  "2 Sick/Casual leave requests pending — triggers class substitution.",
  "November 2026 Payroll draft ready for lock & Accounts posting."
];
