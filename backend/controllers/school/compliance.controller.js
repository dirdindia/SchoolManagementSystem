const { ComplianceDoc } = require('../../models/school/ComplianceDoc');
const { asyncHandler } = require('../../utils/asyncHandler');
const { syncComplianceExpiryAlerts, clearComplianceAlertsForDoc } = require('../../utils/syncComplianceAlerts');

const STANDARD_CHECKLIST = [
  {
    title: 'CBSE / Board Affiliation Certificate',
    category: 'Board Affiliation',
    certificateNo: '',
    issuingAuthority: 'CBSE / State Education Board',
    issueDate: '',
    expiryDate: '',
    status: 'Pending Renewal',
    notes: 'Required for board exam registration & TC validity.'
  },
  {
    title: 'UDISE+ & APAAR School Registration',
    category: 'UDISE+ & Gov',
    certificateNo: '',
    issuingAuthority: 'Ministry of Education (UDISE+)',
    issueDate: '',
    expiryDate: '',
    status: 'Permanent',
    notes: 'Permanent school UDISE+ code & DigiLocker APAAR mapping.'
  },
  {
    title: 'Fire Safety NOC',
    category: 'Fire & Safety',
    certificateNo: '',
    issuingAuthority: 'District Fire Officer',
    issueDate: '',
    expiryDate: '',
    status: 'Pending Renewal',
    notes: 'Annual fire safety inspection & extinguisher compliance.'
  },
  {
    title: 'Building Structural Safety Certificate',
    category: 'Building & Health',
    certificateNo: '',
    issuingAuthority: 'PWD / Municipal Engineer',
    issueDate: '',
    expiryDate: '',
    status: 'Pending Renewal',
    notes: 'Campus structural safety & classroom capacity approval.'
  },
  {
    title: 'Safe Drinking Water & Sanitation Certificate',
    category: 'Building & Health',
    certificateNo: '',
    issuingAuthority: 'Municipal / Health Department',
    issueDate: '',
    expiryDate: '',
    status: 'Pending Renewal',
    notes: 'Mandatory yearly hygiene & RO water test report.'
  },
  {
    title: 'Society / Trust Registration Deed',
    category: 'Trust & Legal',
    certificateNo: '',
    issuingAuthority: 'Registrar of Societies',
    issueDate: '',
    expiryDate: '',
    status: 'Permanent',
    notes: 'Permanent school governing body registration document.'
  }
];

// GET /api/compliance
const listComplianceDocs = asyncHandler(async (req, res) => {
  await syncComplianceExpiryAlerts();

  const { search = '', category = '', status = '' } = req.query;
  const query = {};

  if (category) query.category = category;
  if (status) query.status = status;
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { title: regex },
      { certificateNo: regex },
      { issuingAuthority: regex }
    ];
  }

  const [docs, allDocs] = await Promise.all([
    ComplianceDoc.find(query).sort({ createdAt: -1 }).lean(),
    ComplianceDoc.find().select('status category').lean()
  ]);

  const validCount = allDocs.filter((d) => d.status === 'Valid' || d.status === 'Permanent').length;
  const attentionCount = allDocs.filter((d) =>
    ['Expiring Soon', 'Expired', 'Pending Renewal'].includes(d.status)
  ).length;

  res.status(200).json({
    success: true,
    data: docs,
    stats: {
      total: allDocs.length,
      validCount,
      attentionCount
    }
  });
});

// POST /api/compliance
const createComplianceDoc = asyncHandler(async (req, res) => {
  const created = await ComplianceDoc.create(req.body);
  await syncComplianceExpiryAlerts();
  const refreshed = await ComplianceDoc.findById(created._id).lean();
  res.status(201).json({
    success: true,
    message: `Added compliance record "${created.title}".`,
    data: refreshed || created
  });
});

// PUT /api/compliance/:id
const updateComplianceDoc = asyncHandler(async (req, res) => {
  const updated = await ComplianceDoc.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Compliance document not found.' });
  }

  await clearComplianceAlertsForDoc(updated._id);
  await syncComplianceExpiryAlerts();
  const refreshed = await ComplianceDoc.findById(updated._id).lean();

  res.status(200).json({
    success: true,
    message: `Updated "${updated.title}".`,
    data: refreshed || updated
  });
});

// DELETE /api/compliance/:id
const deleteComplianceDoc = asyncHandler(async (req, res) => {
  const deleted = await ComplianceDoc.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Compliance document not found.' });
  }

  await clearComplianceAlertsForDoc(req.params.id);

  res.status(200).json({
    success: true,
    message: `Removed "${deleted.title}" from Compliance Vault.`
  });
});

// POST /api/compliance/load-defaults
const loadStandardChecklist = asyncHandler(async (_req, res) => {
  let added = 0;
  for (const item of STANDARD_CHECKLIST) {
    const exists = await ComplianceDoc.exists({ title: item.title });
    if (!exists) {
      await ComplianceDoc.create(item);
      added += 1;
    }
  }

  res.status(200).json({
    success: true,
    message: `Loaded ${added} standard statutory compliance checklist items.`
  });
});

module.exports = {
  listComplianceDocs,
  createComplianceDoc,
  updateComplianceDoc,
  deleteComplianceDoc,
  loadStandardChecklist
};
