export const hostelMenuGroups = [
  {
    title: "Hostel & Boarding (Doc §16)",
    items: [
      { id: "dashboard", label: "Hostel Dashboard", phase: "P3", desc: "Occupancy across blocks, night outings, roll call & mess metrics." },
      { id: "blocks", label: "Blocks, Rooms & Beds", phase: "P3", desc: "Single, double & dorm rooms with amenities & gender rules." },
      { id: "allocation", label: "Room Allocation & Vacate", phase: "P3", desc: "Admit boarders, roommate pairing, transfer & dues clearance." },
      { id: "rollcall", label: "Attendance & Night Roll Call", phase: "P3", desc: "Morning, evening & night curfew roll call with missing protocol." },
      { id: "outings", label: "Leave & Outing Gate Pass", phase: "P3", desc: "Parent-consented weekend outings, pick-up verification & return logs." },
      { id: "visitors", label: "Hostel Visitors", phase: "P3", desc: "Visiting hour schedule, authorised relation check & restricted list." },
      { id: "mess", label: "Mess & Nutrition Menu", phase: "P3", desc: "Weekly Veg/Jain/Allergy-safe menu, meal counts & hygiene audit." },
      { id: "welfare", label: "Discipline & Welfare", phase: "P3", desc: "Study hall attendance, homesickness buddy support & sick-bay link." },
      { id: "fees", label: "Hostel & Mess Fees", phase: "P3", desc: "Room, mess, laundry & caution deposits posted to Accounts." },
      { id: "maintenance", label: "Inventory & Laundry", phase: "P3", desc: "Beds, cupboards, room repair tickets & student laundry logs." },
      { id: "reports", label: "Hostel Reports", phase: "P3", desc: "Occupancy sheet, roll call register, outing & mess attendance logs." }
    ]
  }
];

export const hostelAlerts = [
  "Night Roll Call scheduled at 9:30 PM across Blocks A, B & C.",
  "2 Weekend Outing Requests awaiting parent digital consent.",
  "Block-B Solar Water Heater preventive check completed."
];
