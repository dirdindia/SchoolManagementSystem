export const principalMenuGroups = [
  {
    title: "Leadership & Operations (Doc §6)",
    items: [
      { id: "dashboard", label: "Principal Dashboard", phase: "MVP", desc: "Live attendance heatmap, academics, fee collection, alerts & approvals." },
      { id: "approvals", label: "Approval Inbox", phase: "MVP", desc: "Single queue for fee concessions, TCs, long leaves, circulars & POs with SLA." },
      { id: "attendance", label: "Attendance Monitor", phase: "MVP", desc: "Real-time class attendance status, unmarked alerts & chronic absence flags." },
      { id: "academic-perf", label: "Academic Performance", phase: "MVP", desc: "Class, section, subject & teacher comparisons + board exam readiness." },
      { id: "observations", label: "Classroom Observation", phase: "P2", desc: "Walkthrough rubrics, teaching engagement scores & teacher feedback." },
      { id: "syllabus", label: "Syllabus Progress", phase: "P2", desc: "Track subject completion vs plan across all wings." },
      { id: "discipline", label: "Discipline & Behaviour", phase: "MVP", desc: "Incident log, house merits/commendations & parent meeting scheduling." },
      { id: "staff-appraisal", label: "Staff Overview & Appraisal", phase: "P2", desc: "Teacher workload, qualifications, observation scores & annual increments." },
      { id: "escalations", label: "Parent Escalations", phase: "MVP", desc: "Complaints & SLA breaches escalated from Teacher or Front Office desk." },
      { id: "circular-approval", label: "Circular Approval", phase: "MVP", desc: "Review bilingual school notices and authorize publishing." },
      { id: "meetings", label: "Meetings & Calendar", phase: "P2", desc: "Staff briefings, PTM dates, board inspections & annual events." },
      { id: "safety-compliance", label: "Safety & Compliance", phase: "P2", desc: "Drills, NOC expiries, mandatory POCSO training & audit status." },
      { id: "admissions-overview", label: "Admissions Overview", phase: "MVP", desc: "Enrolment funnel, class seat fill & age/capacity overrides." },
      { id: "reports", label: "Reports & Insights", phase: "P2", desc: "Scheduled daily principal brief, weekly academic & monthly fee briefs." }
    ]
  },
  {
    title: "Executive MIS Analytics",
    tag: "Merged §25",
    items: [
      { id: "mis-scorecard", label: "Executive Scorecard", phase: "P2", desc: "Read-only board-level tiles: enrolment, surplus margin, CBSE pass % & NPS." },
      { id: "mis-enrolment", label: "Enrolment & Retention", phase: "P2", desc: "Admission source ROI, withdrawals & retention cohort trends." },
      { id: "mis-finance", label: "Financial Performance", phase: "P2", desc: "Collection efficiency, dues ageing, salary-to-revenue ratio & surplus." },
      { id: "mis-staff", label: "Staff Analytics", phase: "P2", desc: "Teacher-student ratio, attrition & appraisal distribution." },
      { id: "mis-nps", label: "Parent Satisfaction NPS", phase: "P3", desc: "Survey themes, satisfaction scores & complaint turnaround." },
      { id: "mis-predictive", label: "Predictive Early Warnings", phase: "P3", desc: "At-risk student flags, dropout warning & bus capacity forecast." },
      { id: "mis-boardpack", label: "Board Pack Builder", phase: "P3", desc: "Compile monthly/quarterly Trustee management briefs." }
    ]
  },
  {
    title: "Safeguarding & Sign-Offs",
    tag: "Merged §21/§24",
    items: [
      { id: "safeguarding", label: "Anti-bullying & POCSO", phase: "P2", desc: "Restricted safeguarding case files visible only to designated committee." },
      { id: "tc-signoff", label: "TC & Report Sign-Off", phase: "P2", desc: "Digital signature approval for Transfer Certificates & UDISE+ submissions." }
    ]
  }
];

export const principalAlerts = [
  "Class VIII-B attendance unmarked past 10:00 AM cutoff.",
  "Circular CIR-503 approval SLA: 2 hours remaining.",
  "3 students in Class XI flagged for chronic Monday-Friday absence."
];
