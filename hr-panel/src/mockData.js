export const schoolDetails = {
  name: "Gurukul International School",
  hrLead: "Ms. Aparna Nair (HR & Compliance Director)",
  payrollMonth: "November 2026"
};

export const staffRoster = [
  { id: "EMP-0101", name: "Dr. Shalini Mukherji", dept: "Senior Physics", qualification: "Ph.D, M.Ed • CTET Valid", policeVerification: "Verified", pocsoTraining: "Completed", netPay: "₹1,18,500", status: "Active" },
  { id: "EMP-0102", name: "Mrs. Meenakshi Raman", dept: "Mathematics", qualification: "M.Sc, B.Ed • CTET Valid", policeVerification: "Verified", pocsoTraining: "Completed", netPay: "₹92,400", status: "Active" },
  { id: "EMP-0103", name: "Mr. Vikram Singh", dept: "Transport Driver (Bus #04)", qualification: "Heavy PSV Licence", policeVerification: "Expiring in 12d", pocsoTraining: "Due", netPay: "₹28,500", status: "Compliance Alert" },
  { id: "EMP-0104", name: "Mr. Vivek Deshmukh", dept: "Chemistry", qualification: "M.Sc, B.Ed • CTET Valid", policeVerification: "Verified", pocsoTraining: "Completed", netPay: "₹84,000", status: "On Medical Leave" }
];

export const leaveRequests = [
  { id: "LVE-88", staff: "Mr. Vivek Deshmukh (EMP-0104)", type: "Sick Leave (2 Days)", dates: "07 - 08 Dec", balance: "6 days left", substitutionTriggered: true, status: "Pending" },
  { id: "LVE-89", staff: "Ms. Priya Malhotra (EMP-0118)", type: "Casual Leave (1 Day)", dates: "11 Dec", balance: "4 days left", substitutionTriggered: false, status: "Pending" }
];

export const payrollSummary = [
  { category: "Teaching Faculty", count: 180, gross: "₹1.42 Cr", pfEsiTds: "₹18.6 L", net: "₹1.23 Cr" },
  { category: "Admin & Front Office", count: 34, gross: "₹16.4 L", pfEsiTds: "₹2.1 L", net: "₹14.3 L" },
  { category: "Transport & Security", count: 48, gross: "₹13.2 L", pfEsiTds: "₹1.6 L", net: "₹11.6 L" }
];
