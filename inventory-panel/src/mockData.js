export const schoolDetails = {
  name: "Gurukul International School",
  storeManager: "Mr. Rajesh Kulkarni (Procurement & Store Head)",
  academicYear: "2026-27"
};

export const stockItems = [
  { id: "ITM-101", name: "CBSE Class X NCERT + Workbook Kit", store: "Uniform & Book Shop", stock: 142, reorder: 40, unit: "Sets", price: "₹2,450", expiry: "N/A" },
  { id: "ITM-102", name: "Winter Blazer — Navy Crest (Size 32-38)", store: "Uniform & Book Shop", stock: 18, reorder: 25, unit: "Pcs", price: "₹1,850", expiry: "N/A" },
  { id: "ITM-103", name: "Hydrochloric Acid (Analytical Grade 500ml)", store: "Science Lab Store", stock: 12, reorder: 10, unit: "Bottles", price: "₹420", expiry: "30 Mar 2027" },
  { id: "ITM-104", name: "3D Printer PLA Filament Spools (1kg)", store: "Main / ATL Store", stock: 34, reorder: 12, unit: "Spools", price: "₹1,150", expiry: "N/A" },
  { id: "ITM-105", name: "A4 Copier Paper Ream (75 GSM)", store: "Main Store", stock: 220, reorder: 60, unit: "Reams", price: "₹290", expiry: "N/A" }
];

export const initialIndents = [
  { id: "IND-401", dept: "Chemistry Lab", requestedBy: "Mr. Vivek Deshmukh", item: "Borosilicate Beakers (250ml) x 40", status: "Pending Approval", value: "₹14,800" },
  { id: "IND-402", dept: "Sports Complex", requestedBy: "Coach Gurpreet Singh", item: "Match-grade Cricket Leather Balls x 24", status: "PO Issued", value: "₹19,200" },
  { id: "IND-403", dept: "Exam Cell", requestedBy: "Exam Controller", item: "OMR Answer Sheets Bundle (5,000)", status: "GRN Completed", value: "₹11,500" }
];

export const assetRegister = [
  { tag: "AST-IT-089", name: "Interactive Smartboard 75\" (Room XII-A)", custodian: "IT & Academic Wing", amcStatus: "Valid till Dec 2027", condition: "Optimal" },
  { tag: "AST-TR-014", name: "Solar Water Heater (Boys Hostel)", custodian: "Estate Office", amcStatus: "Renewal Due in 18d", condition: "Service Scheduled" },
  { tag: "AST-LB-031", name: "RFID Library Self-Check Kiosk", custodian: "Central Library", amcStatus: "Valid till Aug 2027", condition: "Optimal" }
];
