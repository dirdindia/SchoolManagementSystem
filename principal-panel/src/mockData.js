export const schoolDetails = {
  name: "Gurukul International School",
  shortName: "GIS New Delhi",
  affiliation: "CBSE Affiliation No: 2130849",
  academicYear: "2026-27",
  principal: "Dr. Shalini Mukherji",
  vicePrincipal: "Prof. Arvind Krishnan"
};

export const initialApprovals = [
  {
    id: "APR-2026-101",
    type: "Fee Concession",
    requester: "Accountant Desk • Mr. R. Nair",
    subject: "30% Merit Concession for Ananya Singhania (XII-Commerce)",
    urgency: "High",
    slaRemaining: "4h left",
    status: "Pending",
    amountOrImpact: "₹55,500 / yr",
    note: "Topped Class XI Aggregate (98.4%); verified by Fee Committee."
  },
  {
    id: "APR-2026-102",
    type: "Transfer Certificate",
    requester: "Registrar Cell • Ms. Kavita Joshi",
    subject: "TC Release for Kabir Verma (IX-B) — Father Transfer to Pune",
    urgency: "Medium",
    slaRemaining: "14h left",
    status: "Pending",
    amountOrImpact: "All Dues Cleared",
    note: "Library, Hostel, Transport & Accounts NOCs attached."
  },
  {
    id: "APR-2026-103",
    type: "Circular Publish",
    requester: "Communication Desk",
    subject: "Winter Schedule & PTM Slot Circular (Classes Nursery - XII)",
    urgency: "High",
    slaRemaining: "2h left",
    status: "Pending",
    amountOrImpact: "3,450 Parents",
    note: "Hindi + English bilingual PDF ready for push & WhatsApp."
  },
  {
    id: "APR-2026-104",
    type: "Purchase Order",
    requester: "Inventory & Lab Store",
    subject: "Atal Tinkering Lab 3D Printer Filaments & Drone Kits",
    urgency: "Low",
    slaRemaining: "36h left",
    status: "Pending",
    amountOrImpact: "₹1,42,000",
    note: "3 vendor quotes compared; lowest compliant bid selected."
  }
];

export const classAttendanceHeat = [
  { wing: "Pre-Primary", present: "94.2%", unmarked: 0, late: 4, alert: "Normal" },
  { wing: "Primary (I - V)", present: "96.8%", unmarked: 0, late: 6, alert: "Normal" },
  { wing: "Middle (VI - VIII)", present: "95.1%", unmarked: 1, late: 9, alert: "1 class pending" },
  { wing: "Secondary (IX - X)", present: "97.4%", unmarked: 0, late: 3, alert: "Normal" },
  { wing: "Senior Sec (XI - XII)", present: "93.9%", unmarked: 0, late: 11, alert: "3 chronic absences" }
];

export const disciplineCases = [
  { id: "DISC-41", student: "Rohan Kapoor (IX-C)", category: "Mobile Misuse", severity: "Medium", action: "Parent Call Scheduled", date: "Today, 09:40 AM", restricted: false },
  { id: "DISC-42", student: "Protected Case #SH-09", category: "Anti-Bullying Committee", severity: "High", action: "Restricted Committee Review", date: "Yesterday", restricted: true },
  { id: "DISC-43", student: "Aarav Sharma (XII-A)", category: "Merit Commendation (+25 House Pts)", severity: "Positive", action: "Principal Honour Roll", date: "Yesterday", restricted: false }
];

export const teacherObservations = [
  { id: "OBS-11", teacher: "Mrs. Meenakshi Raman", subject: "Mathematics (XII-B)", planning: "4.9/5", engagement: "5.0/5", techUse: "4.8/5", status: "Exemplary", nextReview: "18 Dec 2026" },
  { id: "OBS-12", teacher: "Mr. Vivek Deshmukh", subject: "Chemistry (XI-A)", planning: "4.5/5", engagement: "4.6/5", techUse: "4.4/5", status: "Feedback Shared", nextReview: "22 Dec 2026" },
  { id: "OBS-13", teacher: "Ms. Priya Malhotra", subject: "English Lit (VIII-A)", planning: "4.7/5", engagement: "4.9/5", techUse: "4.7/5", status: "Exemplary", nextReview: "05 Jan 2027" }
];

export const executiveMisData = {
  funnel: [
    { stage: "Admissions Enquiries (2026-27)", count: 1480, rate: "100%" },
    { stage: "Applications Submitted", count: 860, rate: "58.1%" },
    { stage: "Confirmed Admissions", count: 382, rate: "96% Seat Fill" }
  ],
  predictiveWarnings: [
    { area: "Academic At-Risk Cohort", detail: "14 students flagged (>15% drop + attendance <82%)", severity: "Monitor" },
    { area: "Fee Dues Ageing (>60 Days)", detail: "₹14.2 Lakhs across 38 accounts; reminders active", severity: "Actioned" },
    { area: "Transport Demand Forecast", detail: "Dwarka Sec 12 route at 94% — plan 1 AC Bus for AY 2027-28", severity: "Planning" }
  ],
  escalatedGrievances: [
    { id: "GRV-109", parent: "Mr. Vikram Verma (IX-B)", subject: "Bus #04 delay at Vasant Kunj Stop 3", sla: "4h left", status: "Open" }
  ]
};

