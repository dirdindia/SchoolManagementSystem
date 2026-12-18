export const accountantMenuGroups = [
  {
    title: "Fees & Accounts (Doc §13)",
    items: [
      { id: "dashboard", label: "Accounts Dashboard", phase: "MVP", desc: "Today collections, month recovery, pending arrears & cash position." },
      { id: "collection", label: "Fee Collection Counter", phase: "MVP", desc: "Search student/sibling, apply late fee/concession & print receipt." },
      { id: "online-pay", label: "Online Payment Monitor", phase: "MVP", desc: "Razorpay/UPI gateway status, webhooks & bank reconciliation." },
      { id: "invoicing", label: "Fee Invoicing & Notices", phase: "MVP", desc: "Bulk demand notices with QR payment links & RTE exclusions." },
      { id: "concessions", label: "Concessions & Scholarships", phase: "MVP", desc: "Merit, sibling, staff ward, sports & EWS waiver tracking." },
      { id: "refunds", label: "Refunds & Adjustments", phase: "MVP", desc: "Caution deposit refunds, pro-rata withdrawals & sibling transfers." },
      { id: "defaulters", label: "Defaulters & Reminders", phase: "MVP", desc: "Ageing buckets, promise-to-pay logs & exam/TC hold flags." },
      { id: "cheques", label: "Cheque & Bank Mgmt", phase: "P2", desc: "PDC tracking, bank deposit slips & bounce charge recovery." },
      { id: "shop-billing", label: "Shop & Misc Billing", phase: "P2", desc: "Uniform, book bundles, trip fees & event ticket invoices." },
      { id: "expenses", label: "Expenses & Vouchers", phase: "P2", desc: "Petty cash, staff advances & approved vendor payment vouchers." },
      { id: "vendors", label: "Vendor Payables", phase: "P2", desc: "PO-matched supplier bills, TDS deductions & payment ageing." },
      { id: "ledgers", label: "Ledgers & Tally Export", phase: "P2", desc: "Cash book, bank book, trial balance, balance sheet & Tally XML." },
      { id: "budgets", label: "Budget & Scholarship Fund", phase: "P3", desc: "Departmental budget vs actuals & donor scholarship ledger." },
      { id: "statutory", label: "Statutory & Tax (TDS/PF)", phase: "P2", desc: "TDS filings, PF/ESI challans, GST & parent tax certificates." },
      { id: "day-close", label: "Cashier Shift & Day Close", phase: "MVP", desc: "Denomination cash count, variance check & day lock." },
      { id: "reports", label: "Fee Reports", phase: "MVP", desc: "Head-wise, mode-wise & class-wise collection & dues registers." }
    ]
  },
  {
    title: "Canteen, Donations & MIS",
    tag: "Merged §20/23/25",
    items: [
      { id: "canteen-pos", label: "Canteen RFID Wallet POS", phase: "P3", desc: "Cashless student meal POS billing with allergy block & daily spend limit." },
      { id: "alumni-fund", label: "Alumni Endowment Fund", phase: "P3", desc: "Alumni scholarship donations, donor receipts & fund utilization." },
      { id: "finance-mis", label: "Financial MIS & Surplus", phase: "P2", desc: "Operating surplus margin, per-student revenue & salary-to-revenue ratio." }
    ]
  }
];

export const accountantAlerts = [
  "38 Defaulter accounts >60 days overdue (₹14.2 Lakhs).",
  "2 Cheque clearing confirmations pending from HDFC Bank.",
  "Cashier Shift-1 Day Close reconciliation due at 4:30 PM."
];
