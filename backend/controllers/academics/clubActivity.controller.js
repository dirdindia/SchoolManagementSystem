const { HousePointEntry, SchoolClub } = require('../../models/academics/ClubActivity');
const { AcademicMeta } = require('../../models/academics/AcademicMeta');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { Student } = require('../../models/students/Student');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { Notification } = require('../../models/auth/Notification');
const { asyncHandler } = require('../../utils/asyncHandler');

async function resolveActiveOrRequestedYear(requestedFyId) {
  const years = await FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean();
  const currentYear =
    (requestedFyId && years.find((y) => String(y._id) === String(requestedFyId))) ||
    years.find((y) => y.isActive) ||
    years[0] ||
    null;
  return { years, currentYear };
}

async function buildHouseLeaderboard(financialYearId) {
  const [meta, enrollments, pointSums] = await Promise.all([
    AcademicMeta.findOne({ singletonKey: 'MAIN_ACADEMIC_META' }).lean(),
    StudentEnrollment.find({ financialYearId, status: 'Enrolled' })
      .populate('studentId', 'house')
      .select('studentId')
      .lean(),
    HousePointEntry.aggregate([
      { $match: { financialYearId } },
      {
        $group: {
          _id: '$houseName',
          totalPoints: { $sum: '$points' },
          entriesCount: { $sum: 1 }
        }
      }
    ])
  ]);

  const studentCountByHouse = new Map();
  for (const en of enrollments) {
    const house = String(en.studentId?.house || '').trim();
    if (!house) continue;
    studentCountByHouse.set(house.toLowerCase(), (studentCountByHouse.get(house.toLowerCase()) || 0) + 1);
  }

  const pointsByHouse = new Map();
  for (const row of pointSums) {
    pointsByHouse.set(String(row._id || '').trim().toLowerCase(), {
      totalPoints: Number(row.totalPoints || 0),
      entriesCount: Number(row.entriesCount || 0)
    });
  }

  const configuredHouses = meta?.houses?.length
    ? meta.houses
    : [
        { name: 'Ashoka', color: 'Amber', motto: 'Courage & Wisdom' },
        { name: 'Tagore', color: 'Emerald', motto: 'Creativity & Grace' },
        { name: 'Raman', color: 'Sky', motto: 'Curiosity & Truth' },
        { name: 'Shivaji', color: 'Rose', motto: 'Valor & Service' }
      ];

  return configuredHouses
    .map((h) => {
      const key = String(h.name || '').trim().toLowerCase();
      const pt = pointsByHouse.get(key) || { totalPoints: 0, entriesCount: 0 };
      return {
        name: h.name,
        color: h.color || 'Teal',
        motto: h.motto || '',
        studentCount: studentCountByHouse.get(key) || 0,
        totalPoints: pt.totalPoints,
        entriesCount: pt.entriesCount
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints || a.name.localeCompare(b.name));
}

// STAFF PORTAL: GET /api/staff-portal/houses-clubs?financialYearId=&page=1&limit=10&houseName=
const getTeacherHousesAndClubs = asyncHandler(async (req, res) => {
  const { currentYear } = await resolveActiveOrRequestedYear(req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: { leaderboard: [], entries: [], clubs: [], students: [] },
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const entryFilter = { financialYearId: currentYear._id };
  if (req.query.houseName && req.query.houseName !== 'All') {
    entryFilter.houseName = req.query.houseName;
  }

  const [leaderboard, entries, total, clubs, enrollments] = await Promise.all([
    buildHouseLeaderboard(currentYear._id),
    HousePointEntry.find(entryFilter).sort({ awardedDate: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    HousePointEntry.countDocuments(entryFilter),
    SchoolClub.find({ financialYearId: currentYear._id, isActive: true }).sort({ name: 1 }).lean(),
    StudentEnrollment.find({ financialYearId: currentYear._id, status: 'Enrolled' })
      .populate('studentId', '_id name admissionNo house')
      .select('studentId className sectionName')
      .limit(120)
      .lean()
  ]);

  const students = enrollments
    .filter((e) => e.studentId)
    .map((e) => ({
      _id: e.studentId._id,
      name: e.studentId.name,
      admissionNo: e.studentId.admissionNo,
      house: e.studentId.house || '',
      classLabel: `${e.className}-${e.sectionName}`
    }));

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: { leaderboard, entries, clubs, students },
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// STAFF PORTAL: POST /api/staff-portal/house-points
const awardHousePoints = asyncHandler(async (req, res) => {
  const { financialYearId, houseName, title, category, points, studentId, awardedDate, remarks } = req.body;
  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });
  }

  let studentDoc = null;
  if (studentId) {
    studentDoc = await Student.findById(studentId).select('_id name house').lean();
  }

  const entry = await HousePointEntry.create({
    financialYearId: fy._id,
    houseName: houseName.trim(),
    title: title.trim(),
    category,
    points: Number(points),
    studentId: studentDoc?._id || null,
    studentName: studentDoc?.name || '',
    awardedDate: awardedDate || new Date().toISOString().slice(0, 10),
    awardedByName: req.user.name || req.user.role,
    awardedByUserId: req.user._id,
    remarks: (remarks || '').trim()
  });

  if (studentDoc) {
    await Notification.create({
      title: `House Merit ${points > 0 ? `+${points}` : points} pts: ${houseName}`,
      message: `${req.user.name} recorded ${points > 0 ? `+${points}` : points} house points for ${title} (${houseName} House).`,
      type: 'notice',
      targetRoles: ['student'],
      targetStudentId: studentDoc._id,
      link: '/clubs',
      refId: `house-pt-${entry._id}`
    });
  }

  res.status(201).json({
    success: true,
    message: `Recorded ${points > 0 ? `+${points}` : points} points for ${houseName} House.`,
    data: entry.toObject()
  });
});

// STAFF PORTAL: DELETE /api/staff-portal/house-points/:id
const deleteHousePointEntry = asyncHandler(async (req, res) => {
  const entry = await HousePointEntry.findById(req.params.id);
  if (!entry) return res.status(404).json({ success: false, message: 'Point entry not found.' });

  const fy = await FinancialYear.findById(entry.financialYearId).lean();
  if (fy?.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  await entry.deleteOne();
  res.status(200).json({ success: true, message: 'House point entry removed.' });
});

// STAFF PORTAL: POST /api/staff-portal/clubs
const createSchoolClub = asyncHandler(async (req, res) => {
  const { financialYearId, name, category, description, schedule, venue, maxMembers } = req.body;
  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  const exists = await SchoolClub.findOne({ financialYearId: fy._id, name: name.trim() }).lean();
  if (exists) {
    return res.status(409).json({ success: false, message: `Club "${name.trim()}" already exists in FY ${fy.label}.` });
  }

  const club = await SchoolClub.create({
    financialYearId: fy._id,
    name: name.trim(),
    category,
    description: (description || '').trim(),
    schedule: (schedule || '').trim() || 'Every Friday • 2:30 PM',
    venue: (venue || '').trim() || 'Activity Hall',
    mentorUserId: req.user._id,
    mentorName: req.user.name || 'Faculty Mentor',
    maxMembers: Number(maxMembers || 40)
  });

  res.status(201).json({
    success: true,
    message: `Created club "${club.name}".`,
    data: club.toObject()
  });
});

// STAFF PORTAL: DELETE /api/staff-portal/clubs/:id
const deleteSchoolClub = asyncHandler(async (req, res) => {
  const club = await SchoolClub.findById(req.params.id);
  if (!club) return res.status(404).json({ success: false, message: 'Club not found.' });

  const fy = await FinancialYear.findById(club.financialYearId).lean();
  if (fy?.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  await club.deleteOne();
  res.status(200).json({ success: true, message: `Deleted club "${club.name}".` });
});

// STUDENT PORTAL: GET /api/student-portal/houses-clubs?financialYearId=&page=1&limit=10
const getStudentHousesAndClubs = asyncHandler(async (req, res) => {
  const { currentYear } = await resolveActiveOrRequestedYear(req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: { myHouse: req.student?.house || '', leaderboard: [], recentEntries: [], clubs: [] },
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const entryFilter = { financialYearId: currentYear._id };
  const [leaderboard, recentEntries, total, clubs] = await Promise.all([
    buildHouseLeaderboard(currentYear._id),
    HousePointEntry.find(entryFilter).sort({ awardedDate: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    HousePointEntry.countDocuments(entryFilter),
    SchoolClub.find({ financialYearId: currentYear._id, isActive: true }).sort({ name: 1 }).lean()
  ]);

  const myStudentId = String(req.student._id);
  const formattedClubs = clubs.map((c) => {
    const members = c.members || [];
    return {
      _id: c._id,
      name: c.name,
      category: c.category,
      description: c.description,
      schedule: c.schedule,
      venue: c.venue,
      mentorName: c.mentorName,
      maxMembers: c.maxMembers,
      memberCount: members.length,
      isJoined: members.some((m) => String(m.studentId) === myStudentId)
    };
  });

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: {
      myHouse: req.student.house || '',
      leaderboard,
      recentEntries,
      clubs: formattedClubs
    },
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// STUDENT PORTAL: POST /api/student-portal/clubs/:id/toggle
const toggleStudentClubMembership = asyncHandler(async (req, res) => {
  const club = await SchoolClub.findById(req.params.id);
  if (!club) return res.status(404).json({ success: false, message: 'Club not found.' });

  const fy = await FinancialYear.findById(club.financialYearId).lean();
  if (fy?.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  const myId = String(req.student._id);
  const existingIndex = club.members.findIndex((m) => String(m.studentId) === myId);

  let joined = false;
  if (existingIndex >= 0) {
    club.members.splice(existingIndex, 1);
    joined = false;
  } else {
    if (club.members.length >= Number(club.maxMembers || 40)) {
      return res.status(400).json({ success: false, message: `${club.name} has reached maximum seat capacity.` });
    }
    const enrollment = await StudentEnrollment.findOne({
      financialYearId: club.financialYearId,
      studentId: req.student._id
    }).lean();
    club.members.push({
      studentId: req.student._id,
      studentName: req.student.name,
      admissionNo: req.student.admissionNo || '',
      classLabel: enrollment ? `${enrollment.className}-${enrollment.sectionName}` : ''
    });
    joined = true;
  }

  await club.save();
  res.status(200).json({
    success: true,
    message: joined ? `Joined ${club.name}!` : `Left ${club.name}.`,
    data: { joined, memberCount: club.members.length }
  });
});

module.exports = {
  getTeacherHousesAndClubs,
  awardHousePoints,
  deleteHousePointEntry,
  createSchoolClub,
  deleteSchoolClub,
  getStudentHousesAndClubs,
  toggleStudentClubMembership
};
