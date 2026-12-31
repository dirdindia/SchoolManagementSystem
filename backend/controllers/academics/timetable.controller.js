const { PeriodSchedule, ClassTimetable, WEEK_DAYS } = require('../../models/academics/ClassTimetable');
const { ClassAllocation } = require('../../models/academics/ClassAllocation');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { SchoolClass } = require('../../models/academics/SchoolClass');
const { Subject } = require('../../models/academics/Subject');
const { StaffProfile } = require('../../models/staff/StaffProfile');
const { asyncHandler } = require('../../utils/asyncHandler');

const DEFAULT_BELL_SLOTS = [
  { slotNo: 1, label: 'Period 1', startTime: '08:00', endTime: '08:40', isBreak: false },
  { slotNo: 2, label: 'Period 2', startTime: '08:40', endTime: '09:20', isBreak: false },
  { slotNo: 3, label: 'Period 3', startTime: '09:20', endTime: '10:00', isBreak: false },
  { slotNo: 4, label: 'Period 4', startTime: '10:00', endTime: '10:40', isBreak: false },
  { slotNo: 5, label: 'Recess / Lunch', startTime: '10:40', endTime: '11:05', isBreak: true },
  { slotNo: 6, label: 'Period 5', startTime: '11:05', endTime: '11:45', isBreak: false },
  { slotNo: 7, label: 'Period 6', startTime: '11:45', endTime: '12:25', isBreak: false },
  { slotNo: 8, label: 'Period 7', startTime: '12:25', endTime: '13:05', isBreak: false },
  { slotNo: 9, label: 'Period 8', startTime: '13:05', endTime: '13:45', isBreak: false }
];

// GET /api/classes/timetable?financialYearId=...
const getTimetableWorkspace = asyncHandler(async (req, res) => {
  const { financialYearId } = req.query;
  if (!financialYearId) {
    return res.status(200).json({
      success: true,
      data: { schedule: null, timetables: [], allocations: [] }
    });
  }

  const [schedule, timetables, allocations] = await Promise.all([
    PeriodSchedule.findOne({ financialYearId }).lean(),
    ClassTimetable.find({ financialYearId }).lean(),
    ClassAllocation.find({ financialYearId }).lean()
  ]);

  res.status(200).json({
    success: true,
    data: { schedule, timetables, allocations }
  });
});

// PUT /api/classes/timetable/schedule
const savePeriodSchedule = asyncHandler(async (req, res) => {
  const { financialYearId, days, slots } = req.body;
  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Unlock it first to change bell timings.`
    });
  }

  const normalizedSlots = [...slots]
    .sort((a, b) => a.slotNo - b.slotNo)
    .map((s, idx) => ({ ...s, slotNo: idx + 1 }));

  const saved = await PeriodSchedule.findOneAndUpdate(
    { financialYearId },
    { $set: { days: days || WEEK_DAYS, slots: normalizedSlots } },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Saved bell schedule for FY ${fy.label}.`,
    data: saved
  });
});

// POST /api/classes/timetable/schedule/load-defaults
const loadDefaultBellSchedule = asyncHandler(async (req, res) => {
  const { financialYearId } = req.body;
  if (!financialYearId) {
    return res.status(400).json({ success: false, message: 'financialYearId is required.' });
  }

  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });
  }

  const saved = await PeriodSchedule.findOneAndUpdate(
    { financialYearId },
    { $set: { days: WEEK_DAYS, slots: DEFAULT_BELL_SLOTS } },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Loaded 8-period bell schedule for FY ${fy.label}.`,
    data: saved
  });
});

// PUT /api/classes/timetable/section
const saveSectionTimetable = asyncHandler(async (req, res) => {
  const { financialYearId, classId, sectionName, entries } = req.body;
  const upperSection = sectionName.toUpperCase();

  const [fy, cls] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    SchoolClass.findById(classId).select('_id name').lean()
  ]);

  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Unlock it first to modify timetable.`
    });
  }
  if (!cls) {
    return res.status(404).json({ success: false, message: 'Class not found.' });
  }

  // Gather referenced subjects & teachers + check clashes in other classes/sections
  const subjectIds = new Set();
  const teacherIds = new Set();
  for (const e of entries) {
    if (e.subjectId) subjectIds.add(String(e.subjectId));
    if (e.teacherId) teacherIds.add(String(e.teacherId));
  }

  const [subjectRows, staffRows, otherTimetables, allClasses] = await Promise.all([
    subjectIds.size > 0
      ? Subject.find({ _id: { $in: [...subjectIds] } }).select('_id code name').lean()
      : Promise.resolve([]),
    teacherIds.size > 0
      ? StaffProfile.find({ _id: { $in: [...teacherIds] } }).select('_id name empCode').lean()
      : Promise.resolve([]),
    ClassTimetable.find({
      financialYearId,
      $or: [{ classId: { $ne: classId } }, { sectionName: { $ne: upperSection } }]
    }).lean(),
    SchoolClass.find().select('_id name').lean()
  ]);

  const subjectMap = new Map(subjectRows.map((s) => [String(s._id), s]));
  const staffMap = new Map(staffRows.map((s) => [String(s._id), s]));
  const classNameMap = new Map(allClasses.map((c) => [String(c._id), c.name]));

  // Build clash lookup: `${teacherId}::${day}::${slotNo}` -> "Class 9-B"
  const busyMap = new Map();
  for (const tt of otherTimetables) {
    const cName = classNameMap.get(String(tt.classId)) || 'Another Class';
    for (const item of tt.entries || []) {
      if (!item.teacherId) continue;
      const key = `${String(item.teacherId)}::${item.day}::${item.slotNo}`;
      busyMap.set(key, `${cName}-${tt.sectionName}`);
    }
  }

  // Validate clashes + normalize entries
  const seenSlots = new Set();
  const normalizedEntries = [];

  for (const e of entries) {
    const slotKey = `${e.day}::${e.slotNo}`;
    if (seenSlots.has(slotKey)) continue;
    seenSlots.add(slotKey);

    const sub = subjectMap.get(String(e.subjectId));
    if (!sub) continue;

    const teacherDoc = e.teacherId ? staffMap.get(String(e.teacherId)) : null;
    if (teacherDoc) {
      const clashKey = `${String(teacherDoc._id)}::${e.day}::${e.slotNo}`;
      const busyIn = busyMap.get(clashKey);
      if (busyIn) {
        return res.status(409).json({
          success: false,
          message: `Teacher Clash: ${teacherDoc.name} is already assigned to ${busyIn} on ${e.day} (Slot ${e.slotNo}).`
        });
      }
    }

    normalizedEntries.push({
      day: e.day,
      slotNo: e.slotNo,
      subjectId: sub._id,
      subjectCode: sub.code,
      subjectName: sub.name,
      teacherId: teacherDoc ? teacherDoc._id : null,
      teacherName: teacherDoc ? `${teacherDoc.name} (${teacherDoc.empCode})` : ''
    });
  }

  const saved = await ClassTimetable.findOneAndUpdate(
    { financialYearId, classId, sectionName: upperSection },
    { $set: { entries: normalizedEntries } },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Saved ${cls.name}-${upperSection} weekly timetable (${normalizedEntries.length} slots).`,
    data: saved
  });
});

module.exports = {
  getTimetableWorkspace,
  savePeriodSchedule,
  loadDefaultBellSchedule,
  saveSectionTimetable
};
