export const transportMenuGroups = [
  {
    title: "Transport & GPS Fleet (Doc §15)",
    items: [
      { id: "dashboard", label: "Transport Dashboard", phase: "P2", desc: "Active buses on road, delays, speed alerts & student strength." },
      { id: "routes", label: "Routes & Stops", phase: "P2", desc: "Design morning/afternoon routes, stop timings & geofences." },
      { id: "vehicles", label: "Vehicles & CCTV", phase: "P2", desc: "Bus capacity, GPS devices, speed governors, fitness & PUC dates." },
      { id: "drivers", label: "Drivers & Lady Attendants", phase: "P2", desc: "PSV licence validity, police verification & medical fitness." },
      { id: "allocation", label: "Student Route Allocation", phase: "P2", desc: "Assign students to routes/stops with seat capacity check." },
      { id: "fees", label: "Transport Fee Slabs", phase: "P2", desc: "Distance-band fees posted automatically to student fee ledger." },
      { id: "tracking", label: "Live GPS Tracking", phase: "P2", desc: "Real-time map telemetry, ETA & geofenced parent alerts." },
      { id: "boarding", label: "Boarding & Alighting RFID", phase: "P2", desc: "QR/RFID boarding scans & pre-primary parent drop OTP check." },
      { id: "trips", label: "Trips & Driver Attendance", phase: "P2", desc: "Daily odometer logs, special field trips & overtime." },
      { id: "maintenance", label: "Maintenance & Fuel", phase: "P3", desc: "Preventive service schedule, fuel logs & mileage per route." },
      { id: "safety", label: "Compliance & Safety", phase: "P2", desc: "Permit/insurance expiry blocker & driver speed scoring." },
      { id: "emergency", label: "Breakdown & Emergency", phase: "P3", desc: "One-click breakdown SOS & substitute bus dispatch." },
      { id: "reports", label: "Transport Reports", phase: "P2", desc: "Route manifests, vehicle compliance & cost per student." }
    ]
  }
];

export const transportAlerts = [
  "Bus-04 running 6 mins behind schedule near Civil Lines (ETA auto-updated).",
  "Driver Vikram Singh Police Verification expires in 12 days.",
  "All 145 Morning Shift students RFID-scanned boarded safely."
];
