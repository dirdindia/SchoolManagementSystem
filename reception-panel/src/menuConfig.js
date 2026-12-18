export const receptionMenuGroups = [
  {
    title: "Admissions & Front Office (Doc §7)",
    items: [
      { id: "dashboard", label: "Admissions Dashboard", phase: "MVP", desc: "Enquiry funnel, follow-up tasks, seat fill & front-desk queue." },
      { id: "enquiries", label: "Enquiry Management (CRM)", phase: "MVP", desc: "Capture walk-in/web enquiries, duplicate check & counsellor follow-ups." },
      { id: "online-form", label: "Online Application Form", phase: "MVP", desc: "OTP parent intake, child/sibling data, Aadhaar/APAAR & document uploads." },
      { id: "app-processing", label: "Application Processing", phase: "MVP", desc: "Document verification, age eligibility check & merit scoring sheet." },
      { id: "entrance-test", label: "Entrance Test & Interview", phase: "P2", desc: "Schedule assessment slots, issue hall tickets & record panel feedback." },
      { id: "seat-matrix", label: "Seat Matrix & Quota", phase: "MVP", desc: "Class capacity, RTE/EWS 25% quota, staff ward & waitlist ranking." },
      { id: "offers", label: "Offers & Confirmation", phase: "MVP", desc: "Send time-bound admission offer letters & verify fee payment." },
      { id: "onboarding", label: "Student Onboarding", phase: "MVP", desc: "Generate permanent Admission Number, allocate section, house & logins." },
      { id: "visitors", label: "Visitor Management", phase: "P2", desc: "Walk-in photo/ID scan, host OTP approval & printable visitor badges." },
      { id: "gate-pass", label: "Gate Pass & Early Leave", phase: "MVP", desc: "Approve early-leave gate pass & verify authorised pick-up guardian." },
      { id: "certificates", label: "Certificate Requests", phase: "MVP", desc: "Bonafide, study, character, fee certificate & ID replacement requests." },
      { id: "call-log", label: "Call & Correspondence Log", phase: "P2", desc: "Inbound/outbound callbacks, courier register & DoE circular receipt." },
      { id: "campus-tour", label: "Campus Tour & Open House", phase: "P2", desc: "Schedule parent Saturday campus visits & new parent orientation." },
      { id: "reports", label: "Admissions Reports", phase: "MVP", desc: "Source-wise conversion, counsellor targets & daily front-office log." }
    ]
  },
  {
    title: "Gate, TC & Helpdesk",
    tag: "Merged §21/22/24",
    items: [
      { id: "pickup-otp", label: "Gate Entry & Pick-up OTP", phase: "P3", desc: "Guardian photo + OTP verification at exit & contractor gate permits." },
      { id: "guard-patrol", label: "Guard Patrol & CCTV Log", phase: "P3", desc: "Perimeter QR rounds log & real-time campus visitor headcount." },
      { id: "tc-process", label: "Transfer Certificates (TC)", phase: "P2", desc: "Multi-dept dues check (Fees/Library/Transport/Hostel) & QR TC print." },
      { id: "qr-verify", label: "QR Certificate Verification", phase: "P2", desc: "Verify authenticity of issued TC, Bonafide & Character certificates." },
      { id: "helpdesk", label: "Helpdesk & Grievance Intake", phase: "P2", desc: "Log parent support tickets, route to departments & monitor SLA." }
    ]
  }
];

export const receptionAlerts = [
  "3 walk-in parent enquiries pending today's follow-up call.",
  "Meera Nair (IV-C) early-leave pick-up OTP awaited at Gate 2.",
  "TC/26/0042 dues cleared across all departments — ready for QR print."
];
