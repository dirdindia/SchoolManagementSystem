const { Alumni } = require('../../models/students/Alumni');
const { asyncHandler } = require('../../utils/asyncHandler');

async function generateAlumniCode(batchYear) {
  const count = await Alumni.countDocuments({ batchYear });
  const seq = String(count + 1).padStart(3, '0');
  const candidate = `ALM-${batchYear}-${seq}`;
  const exists = await Alumni.exists({ alumniCode: candidate });
  if (!exists) return candidate;
  return `ALM-${batchYear}-${Date.now().toString().slice(-4)}`;
}

// GET /api/alumni
const listAlumni = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.batchYear && req.query.batchYear !== 'All') {
    filter.batchYear = req.query.batchYear;
  }
  if (req.query.mentorOnly === 'true') {
    filter.isAvailableMentor = true;
  }
  if (req.query.search && req.query.search.trim()) {
    const rx = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [
      { name: rx },
      { alumniCode: rx },
      { currentRole: rx },
      { companyOrCollege: rx },
      { admissionNo: rx },
      { mentorTrack: rx }
    ];
  }

  const [rows, total, mentorsCount, batches] = await Promise.all([
    Alumni.find(filter).sort({ batchYear: -1, createdAt: -1 }).lean(),
    Alumni.countDocuments(),
    Alumni.countDocuments({ isAvailableMentor: true }),
    Alumni.distinct('batchYear')
  ]);

  res.status(200).json({
    success: true,
    data: rows,
    stats: {
      total,
      mentorsCount,
      batches: batches.sort((a, b) => b.localeCompare(a))
    }
  });
});

// POST /api/alumni
const createAlumni = asyncHandler(async (req, res) => {
  const alumniCode = await generateAlumniCode(req.body.batchYear);
  const created = await Alumni.create({
    ...req.body,
    alumniCode
  });

  res.status(201).json({
    success: true,
    message: `Added ${created.name} (Batch ${created.batchYear}) to Alumni Directory.`,
    data: created
  });
});

// PUT /api/alumni/:id
const updateAlumni = asyncHandler(async (req, res) => {
  const updated = await Alumni.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Alumni record not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Updated ${updated.name}.`,
    data: updated
  });
});

// DELETE /api/alumni/:id
const deleteAlumni = asyncHandler(async (req, res) => {
  const deleted = await Alumni.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Alumni record not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Removed ${deleted.name} from Alumni Directory.`
  });
});

module.exports = {
  listAlumni,
  createAlumni,
  updateAlumni,
  deleteAlumni
};
