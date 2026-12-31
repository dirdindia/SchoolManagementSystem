const { Circular } = require('../../models/school/Circular');
const { asyncHandler } = require('../../utils/asyncHandler');

async function generateCircularNo() {
  const year = new Date().getFullYear();
  const count = await Circular.countDocuments();
  const seq = String(count + 1).padStart(3, '0');
  const candidate = `CIR-${year}-${seq}`;
  const exists = await Circular.exists({ circularNo: candidate });
  if (!exists) return candidate;
  return `CIR-${year}-${Date.now().toString().slice(-4)}`;
}

// Public GET /api/circulars/public
const listPublicCirculars = asyncHandler(async (req, res) => {
  const filter = {
    status: 'Published',
    showOnWebsite: true
  };
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }

  const rows = await Circular.find(filter)
    .sort({ isUrgent: -1, createdAt: -1 })
    .limit(50)
    .lean();

  res.status(200).json({
    success: true,
    data: rows
  });
});

// Admin GET /api/circulars
const listAllCirculars = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }
  if (req.query.search && req.query.search.trim()) {
    const rx = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ title: rx }, { circularNo: rx }, { description: rx }];
  }

  const [rows, total, publishedCount, publicCount] = await Promise.all([
    Circular.find(filter).sort({ createdAt: -1 }).lean(),
    Circular.countDocuments(),
    Circular.countDocuments({ status: 'Published' }),
    Circular.countDocuments({ status: 'Published', showOnWebsite: true })
  ]);

  res.status(200).json({
    success: true,
    data: rows,
    stats: {
      total,
      published: publishedCount,
      publicWebsite: publicCount
    }
  });
});

// Admin POST /api/circulars
const createCircular = asyncHandler(async (req, res) => {
  const circularNo = await generateCircularNo();
  const todayStr = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const created = await Circular.create({
    ...req.body,
    circularNo,
    noticeDate: req.body.noticeDate || todayStr,
    publishedBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message:
      created.status === 'Published'
        ? `Notice ${created.circularNo} published${created.showOnWebsite ? ' & synced to website' : ''}!`
        : `Draft ${created.circularNo} saved.`,
    data: created
  });
});

// Admin PUT /api/circulars/:id
const updateCircular = asyncHandler(async (req, res) => {
  const updated = await Circular.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Circular not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Updated notice ${updated.circularNo}.`,
    data: updated
  });
});

// Admin DELETE /api/circulars/:id
const deleteCircular = asyncHandler(async (req, res) => {
  const deleted = await Circular.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Circular not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Deleted notice ${deleted.circularNo}.`
  });
});

module.exports = {
  listPublicCirculars,
  listAllCirculars,
  createCircular,
  updateCircular,
  deleteCircular
};
