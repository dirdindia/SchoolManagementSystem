const { SchoolClass } = require('../models/academics/SchoolClass');
const { Subject } = require('../models/academics/Subject');
const { AcademicMeta } = require('../models/academics/AcademicMeta');

const DEFAULT_CLASSES = [
  {
    name: 'Nursery',
    code: 'CLS-NUR',
    wing: 'Pre-Primary',
    order: 0,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'PP-101', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'PP-102', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'PP-103', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'PP-104', classTeacher: '' },
      { name: 'E', capacity: 45, strength: 0, roomNo: 'PP-105', classTeacher: '' }
    ]
  },
  {
    name: 'KG',
    code: 'CLS-KG',
    wing: 'Pre-Primary',
    order: 1,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'PP-106', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'PP-107', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'PP-108', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'PP-109', classTeacher: '' },
      { name: 'E', capacity: 45, strength: 0, roomNo: 'PP-110', classTeacher: '' }
    ]
  },
  {
    name: 'Class 1',
    code: 'CLS-01',
    wing: 'Primary',
    order: 2,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'PR-101', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'PR-102', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'PR-103', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'PR-104', classTeacher: '' },
      { name: 'E', capacity: 44, strength: 0, roomNo: 'PR-105', classTeacher: '' }
    ]
  },
  {
    name: 'Class 2',
    code: 'CLS-02',
    wing: 'Primary',
    order: 3,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'PR-201', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'PR-202', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'PR-203', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'PR-204', classTeacher: '' },
      { name: 'E', capacity: 44, strength: 0, roomNo: 'PR-205', classTeacher: '' }
    ]
  },
  {
    name: 'Class 3',
    code: 'CLS-03',
    wing: 'Primary',
    order: 4,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'PR-206', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'PR-207', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'PR-208', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'PR-209', classTeacher: '' },
      { name: 'E', capacity: 44, strength: 0, roomNo: 'PR-210', classTeacher: '' }
    ]
  },
  {
    name: 'Class 4',
    code: 'CLS-04',
    wing: 'Primary',
    order: 5,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'PR-301', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'PR-302', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'PR-303', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'PR-304', classTeacher: '' },
      { name: 'E', capacity: 44, strength: 0, roomNo: 'PR-305', classTeacher: '' }
    ]
  },
  {
    name: 'Class 5',
    code: 'CLS-05',
    wing: 'Primary',
    order: 6,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'PR-306', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'PR-307', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'PR-308', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'PR-309', classTeacher: '' },
      { name: 'E', capacity: 44, strength: 0, roomNo: 'PR-310', classTeacher: '' }
    ]
  },
  {
    name: 'Class 6',
    code: 'CLS-06',
    wing: 'Middle',
    order: 7,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'MD-101', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'MD-102', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'MD-103', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'MD-104', classTeacher: '' },
      { name: 'E', capacity: 44, strength: 0, roomNo: 'MD-105', classTeacher: '' },
      { name: 'F', capacity: 44, strength: 0, roomNo: 'MD-106', classTeacher: '' }
    ]
  },
  {
    name: 'Class 7',
    code: 'CLS-07',
    wing: 'Middle',
    order: 8,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'MD-201', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'MD-202', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'MD-203', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'MD-204', classTeacher: '' },
      { name: 'E', capacity: 44, strength: 0, roomNo: 'MD-205', classTeacher: '' },
      { name: 'F', capacity: 44, strength: 0, roomNo: 'MD-206', classTeacher: '' }
    ]
  },
  {
    name: 'Class 8',
    code: 'CLS-08',
    wing: 'Middle',
    order: 9,
    sections: [
      { name: 'A', capacity: 45, strength: 0, roomNo: 'MD-301', classTeacher: '' },
      { name: 'B', capacity: 45, strength: 0, roomNo: 'MD-302', classTeacher: '' },
      { name: 'C', capacity: 45, strength: 0, roomNo: 'MD-303', classTeacher: '' },
      { name: 'D', capacity: 45, strength: 0, roomNo: 'MD-304', classTeacher: '' },
      { name: 'E', capacity: 44, strength: 0, roomNo: 'MD-305', classTeacher: '' },
      { name: 'F', capacity: 40, strength: 0, roomNo: 'MD-306', classTeacher: '' }
    ]
  },
  {
    name: 'Class 9',
    code: 'CLS-09',
    wing: 'Secondary',
    order: 10,
    sections: [
      { name: 'A', capacity: 40, strength: 0, roomNo: 'SC-101', classTeacher: '' },
      { name: 'B', capacity: 40, strength: 0, roomNo: 'SC-102', classTeacher: '' },
      { name: 'C', capacity: 40, strength: 0, roomNo: 'SC-103', classTeacher: '' },
      { name: 'D', capacity: 40, strength: 0, roomNo: 'SC-104', classTeacher: '' },
      { name: 'E', capacity: 40, strength: 0, roomNo: 'SC-105', classTeacher: '' },
      { name: 'F', capacity: 40, strength: 0, roomNo: 'SC-106', classTeacher: '' },
      { name: 'G', capacity: 40, strength: 0, roomNo: 'SC-107', classTeacher: '' },
      { name: 'H', capacity: 40, strength: 0, roomNo: 'SC-108', classTeacher: '' }
    ]
  },
  {
    name: 'Class 10',
    code: 'CLS-10',
    wing: 'Secondary',
    order: 11,
    sections: [
      { name: 'A', capacity: 40, strength: 0, roomNo: 'SC-201', classTeacher: '' },
      { name: 'B', capacity: 40, strength: 0, roomNo: 'SC-202', classTeacher: '' },
      { name: 'C', capacity: 40, strength: 0, roomNo: 'SC-203', classTeacher: '' },
      { name: 'D', capacity: 40, strength: 0, roomNo: 'SC-204', classTeacher: '' },
      { name: 'E', capacity: 40, strength: 0, roomNo: 'SC-205', classTeacher: '' },
      { name: 'F', capacity: 40, strength: 0, roomNo: 'SC-206', classTeacher: '' },
      { name: 'G', capacity: 40, strength: 0, roomNo: 'SC-207', classTeacher: '' },
      { name: 'H', capacity: 40, strength: 0, roomNo: 'SC-208', classTeacher: '' }
    ]
  },
  {
    name: 'Class 11',
    code: 'CLS-11',
    wing: 'Senior Secondary',
    order: 12,
    streams: ['Science (PCM / PCB)', 'Commerce', 'Humanities'],
    sections: [
      { name: 'Science-A', capacity: 45, strength: 0, roomNo: 'SR-101', classTeacher: '' },
      { name: 'Science-B', capacity: 45, strength: 0, roomNo: 'SR-102', classTeacher: '' },
      { name: 'Commerce-A', capacity: 45, strength: 0, roomNo: 'SR-103', classTeacher: '' },
      { name: 'Commerce-B', capacity: 45, strength: 0, roomNo: 'SR-104', classTeacher: '' },
      { name: 'Humanities', capacity: 45, strength: 0, roomNo: 'SR-105', classTeacher: '' },
      { name: 'Bio-Med', capacity: 75, strength: 0, roomNo: 'SR-106', classTeacher: '' }
    ]
  },
  {
    name: 'Class 12',
    code: 'CLS-12',
    wing: 'Senior Secondary',
    order: 13,
    streams: ['Science (PCM / PCB)', 'Commerce', 'Humanities'],
    sections: [
      { name: 'Science-A', capacity: 45, strength: 0, roomNo: 'SR-201', classTeacher: '' },
      { name: 'Science-B', capacity: 45, strength: 0, roomNo: 'SR-202', classTeacher: '' },
      { name: 'Commerce-A', capacity: 45, strength: 0, roomNo: 'SR-203', classTeacher: '' },
      { name: 'Commerce-B', capacity: 45, strength: 0, roomNo: 'SR-204', classTeacher: '' },
      { name: 'Humanities', capacity: 45, strength: 0, roomNo: 'SR-205', classTeacher: '' },
      { name: 'Bio-Med', capacity: 75, strength: 0, roomNo: 'SR-206', classTeacher: '' }
    ]
  }
];

const DEFAULT_SUBJECTS = [
  { code: 'SUB-041', name: 'Mathematics (Standard / Core)', wing: 'IX – XII', type: 'Compulsory', periodsPerWeek: 7, practicalInfo: 'Internal 20M' },
  { code: 'SUB-042', name: 'Physics', wing: 'XI – XII (Sci)', type: 'Stream Core', periodsPerWeek: 8, practicalInfo: 'Lab 30M' },
  { code: 'SUB-043', name: 'Chemistry', wing: 'XI – XII (Sci)', type: 'Stream Core', periodsPerWeek: 8, practicalInfo: 'Lab 30M' },
  { code: 'SUB-083', name: 'Computer Science (Python & AI)', wing: 'IX – XII', type: 'Elective', periodsPerWeek: 6, practicalInfo: 'Lab 30M' },
  { code: 'SUB-055', name: 'Accountancy & FinTech', wing: 'XI – XII (Comm)', type: 'Stream Core', periodsPerWeek: 7, practicalInfo: 'Project 20M' },
  { code: 'SUB-184', name: 'English Language & Literature', wing: 'I – XII', type: 'Compulsory', periodsPerWeek: 6, practicalInfo: 'ASL 20M' },
  { code: 'SUB-302', name: 'Hindi / French / Sanskrit', wing: 'V – X', type: 'Language', periodsPerWeek: 5, practicalInfo: 'Oral 20M' },
  { code: 'SUB-087', name: 'Social Science & Civics', wing: 'VI – X', type: 'Compulsory', periodsPerWeek: 6, practicalInfo: 'Internal 20M' }
];

const DEFAULT_ACADEMIC_META = {
  singletonKey: 'MAIN_ACADEMIC_META',
  houses: [
    { name: 'Ashoka', color: 'Indigo', motto: 'Wisdom & Integrity' },
    { name: 'Tagore', color: 'Amber', motto: 'Creativity & Grace' },
    { name: 'Raman', color: 'Emerald', motto: 'Inquiry & Discovery' },
    { name: 'Shivaji', color: 'Rose', motto: 'Courage & Honour' }
  ],
  categories: [
    'General',
    'RTE / EWS (25%)',
    'Sibling Quota',
    'Staff Ward',
    'Merit Scholar'
  ],
  roomsSummary: '112 Smart Classrooms • 6 Science/CS/ATL Labs • 1,200-Seat Auditorium • Library Pods',
  scheduleSummary: '8 Periods (40 mins each) • Assembly 8:00 AM • Winter Shift 8:30 AM'
};

async function seedClasses() {
  const classCount = await SchoolClass.countDocuments();
  if (classCount === 0) {
    await SchoolClass.insertMany(DEFAULT_CLASSES);
  }

  const subjectCount = await Subject.countDocuments();
  if (subjectCount === 0) {
    await Subject.insertMany(DEFAULT_SUBJECTS);
  }

  const metaExists = await AcademicMeta.findOne({ singletonKey: 'MAIN_ACADEMIC_META' }).lean();
  if (!metaExists) {
    await AcademicMeta.create(DEFAULT_ACADEMIC_META);
  }

  // One-time initial mapping of default subjects to matching classes if none mapped yet
  const alreadyMapped = await SchoolClass.exists({ 'subjects.0': { $exists: true } });
  if (!alreadyMapped) {
    const allSubjects = await Subject.find().lean();
    const byCode = Object.fromEntries(allSubjects.map((s) => [s.code, s._id]));
    const pick = (...codes) => codes.map((c) => byCode[c]).filter(Boolean);

    const wingMapping = {
      'Pre-Primary': pick('SUB-184'),
      Primary: pick('SUB-184', 'SUB-302'),
      Middle: pick('SUB-184', 'SUB-302', 'SUB-087'),
      Secondary: pick('SUB-184', 'SUB-041', 'SUB-302', 'SUB-087', 'SUB-083'),
      'Senior Secondary': pick('SUB-184', 'SUB-041', 'SUB-042', 'SUB-043', 'SUB-055', 'SUB-083')
    };

    const allClasses = await SchoolClass.find().lean();
    for (const cls of allClasses) {
      const subjectIds = wingMapping[cls.wing] || [];
      if (subjectIds.length > 0) {
        await SchoolClass.updateOne({ _id: cls._id }, { $set: { subjects: subjectIds } });
      }
    }
  }
}

module.exports = { seedClasses, DEFAULT_ACADEMIC_META };
