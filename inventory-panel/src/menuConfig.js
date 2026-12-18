export const inventoryMenuGroups = [
  {
    title: "Inventory & Store (Doc §17)",
    items: [
      { id: "dashboard", label: "Store Dashboard", phase: "P2", desc: "Total ₹48.6L stock value, low-stock alerts & pending department indents." },
      { id: "stock", label: "Item Master & Stock", phase: "P2", desc: "Main, uniform shop, lab, sports & hostel store stock + HSN/taxes." },
      { id: "indents", label: "Indent & Requisition", phase: "P2", desc: "Department item requests with stock check & approval workflow." },
      { id: "po", label: "Purchase Orders", phase: "P2", desc: "Compare vendor quotes, issue POs & link payables to Accounts." },
      { id: "grn", label: "GRN & Quality Check", phase: "P2", desc: "Receive deliveries, verify quantity/quality & match invoices." },
      { id: "issue-return", label: "Issue & Return", phase: "P2", desc: "Issue supplies to classes/labs/events & track reusable returns." },
      { id: "shop", label: "Uniform & Book Shop POS", phase: "P2", desc: "Class-wise uniform/NCERT kits, size stock & student ledger POS." },
      { id: "lab-sports", label: "Lab & Sports Stores", phase: "P3", desc: "Chemicals with expiry/hazard labels, breakage & sports kits." },
      { id: "assets", label: "Asset Register", phase: "P3", desc: "Smartboards, IT laptops, lab gear with QR asset tags & depreciation." },
      { id: "amc", label: "Maintenance & AMC", phase: "P3", desc: "Vendor AMC contracts, warranty alerts & service log." },
      { id: "audit", label: "Stock Audit", phase: "P3", desc: "Handheld barcode count, variance reports & approved write-offs." },
      { id: "reports", label: "Inventory Reports", phase: "P2", desc: "Stock valuation, consumption by dept, size demand & asset sheet." }
    ]
  }
];

export const inventoryAlerts = [
  "Winter Blazer (Navy Crest) below reorder level (18/25 pcs left).",
  "Solar Water Heater AMC renewal due in 18 days.",
  "Chemistry Lab indent #IND-401 awaiting PO conversion."
];
