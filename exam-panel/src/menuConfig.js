export const examMenuGroups = [
  {
    title: 'Overview',
    items: [
      {
        id: 'dashboard',
        path: '/',
        label: 'Exam Dashboard',
        icon: 'LayoutDashboard',
        phase: 'MVP',
        desc: 'Exams in progress, marks entry completion & result readiness.'
      }
    ]
  },
  {
    title: 'Exam Setup & Logistics',
    items: [
      {
        id: 'exam-setup',
        path: '/exam-setup',
        label: 'Exam Setup & Terms',
        icon: 'Settings2',
        phase: 'MVP',
        desc: 'Define terms, unit tests, weightage & admit card/result controls.'
      },
      {
        id: 'datesheet',
        path: '/datesheet',
        label: 'Datesheet Builder',
        icon: 'CalendarDays',
        phase: 'MVP',
        desc: 'Build class-wise exam timetables with clash checks & max marks.'
      },
      {
        id: 'hall-tickets',
        path: '/hall-tickets',
        label: 'Hall Tickets & Admit Cards',
        icon: 'Ticket',
        phase: 'MVP',
        desc: 'Generate printable Admit Cards with Fee NOC clearance status.'
      }
    ]
  },
  {
    title: 'Evaluation & Results',
    items: [
      {
        id: 'marks-control',
        path: '/marks-control',
        label: 'Marks Entry & Control',
        icon: 'ClipboardCheck',
        phase: 'MVP',
        desc: 'Open/lock teacher marks entry & enter subject marks directly.'
      },
      {
        id: 'moderation',
        path: '/moderation',
        label: 'Moderation & Grace',
        icon: 'SlidersHorizontal',
        phase: 'MVP',
        desc: 'Review mark distribution & apply audited grace marks.'
      },
      {
        id: 'results',
        path: '/results',
        label: 'Result Processing',
        icon: 'Award',
        phase: 'MVP',
        desc: 'CBSE grade computation, pass/compartment status & publish control.'
      },
      {
        id: 'report-cards',
        path: '/report-cards',
        label: 'Report Card Designer',
        icon: 'FileSpreadsheet',
        phase: 'MVP',
        desc: 'Print NEP 360° Progress Cards with school crest & principal sign.'
      }
    ]
  },
  {
    title: 'Upcoming Exam Modules',
    items: [
      {
        id: 'seating',
        path: '/seating',
        label: 'Seating & Rooms',
        icon: 'Grid3X3',
        phase: 'P2',
        desc: 'Room bench plans & alternate class mixing algorithm.'
      },
      {
        id: 'invigilation',
        path: '/invigilation',
        label: 'Invigilation Duty',
        icon: 'UserCheck',
        phase: 'P2',
        desc: 'Fair invigilator roster with no self-class invigilation rule.'
      },
      {
        id: 'paper-vault',
        path: '/paper-vault',
        label: 'Question Paper Vault',
        icon: 'FileLock2',
        phase: 'P2',
        desc: 'Encrypted Set A/B/C vault with moderator approval & time-lock.'
      },
      {
        id: 'reeval',
        path: '/reeval',
        label: 'Re-evaluation & Supp.',
        icon: 'RotateCcw',
        phase: 'P2',
        desc: 'Parent re-checking applications & supplementary exam workflow.'
      },
      {
        id: 'coscholastic',
        path: '/coscholastic',
        label: 'Co-scholastic & Holistic',
        icon: 'Sparkles',
        phase: 'P2',
        desc: 'Life skills, art, music, sports & holistic portfolio rubrics.'
      },
      {
        id: 'board-loc',
        path: '/board-loc',
        label: 'Board Exam & LOC',
        icon: 'Landmark',
        phase: 'P2',
        desc: 'Class IX–XII CBSE LOC registration & practical mark exports.'
      },
      {
        id: 'analytics',
        path: '/analytics',
        label: 'Exam Analytics',
        icon: 'BarChart3',
        phase: 'P2',
        desc: 'Item analysis, learning outcome heatmaps & YoY cohort trends.'
      }
    ]
  }
];
