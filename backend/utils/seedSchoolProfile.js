const { SchoolProfile } = require('../models/school/SchoolProfile');

const DEFAULT_SCHOOL_PROFILE = {
  singletonKey: 'MAIN_SCHOOL',
  name: 'Gurukul International School',
  shortName: 'GIS New Delhi',
  schoolCode: '27418',
  tagline: 'Empowering Minds, Inspiring Genius, Shaping Tomorrow',
  board: 'CBSE',
  affiliationNo: '2130849',
  affiliationValidUpto: '2030-03-31',
  udiseCode: '07090104512',
  established: '1998',
  schoolType: 'Day + Residential Boarding',
  medium: 'English (Bilingual Notice Support)',
  classesOffered: 'Pre-Primary (Nursery) to Class XII',
  shiftPattern: 'Single Morning Shift',

  trustName: 'Gurukul Educational & Charitable Foundation',
  trustRegNo: 'DEL/SOC/1996/4821',
  panNumber: 'AAATG4821K',
  gstin: '07AAATG4821K1Z5',
  fireNocNo: 'DFS/HQ/2026/NOC-9184',
  fireNocExpiry: '2029-03-15',
  rteQuotaStatus: '25% RTE/EWS Compliant',

  address: 'Institutional Area, Phase-II, Vasant Kunj',
  city: 'New Delhi',
  state: 'Delhi NCR',
  pinCode: '110070',
  geoLocation: '28.5245° N, 77.1588° E',
  phone: '+91 (011) 2689-4000 / 4001',
  admissionHelpline: '+91 98110-98110',
  infirmaryHotline: '+91 (011) 2689-4099',
  email: 'admin@gurukulinternational.edu.in',
  admissionsEmail: 'admissions@gurukulinternational.edu.in',
  supportEmail: 'helpdesk@gurukulinternational.edu.in',
  website: 'https://www.gurukulinternational.edu.in',
  timings: 'Mon - Sat: 07:45 AM – 02:30 PM',

  principalName: 'Dr. Shalini Mukherji',
  principalQualification: 'Ph.D Education, M.Sc Physics • CBSE National Awardee',
  vicePrincipalName: 'Prof. Arvind Krishnan',
  logoUrl: '/school-logo.svg',
  signatureUrl: '',
  sealUrl: '',
  brandAccent: '#0D9488',

  motto: 'Vidya Dadati Vinayam — Knowledge Bestows Humility',
  vision: 'To nurture curious, ethical, and future-ready global citizens anchored in Indian values, scientific temper, and compassionate leadership.',
  mission: 'Deliver NEP 2020 holistic education combining experiential STEM labs, performing arts, competitive athletics, and personalized mentorship for every child.',
  youtube: 'https://youtube.com/@gurukulinternational',
  instagram: '@gurukul_intl_delhi',
  linkedin: 'linkedin.com/school/gurukul-international-delhi'
};

async function seedSchoolProfile() {
  await SchoolProfile.updateOne(
    { singletonKey: 'MAIN_SCHOOL' },
    { $setOnInsert: DEFAULT_SCHOOL_PROFILE },
    { upsert: true }
  );
}

module.exports = { DEFAULT_SCHOOL_PROFILE, seedSchoolProfile };
