const { JobApplication } = require('../../models/staff/JobApplication');
const { JobOpening } = require('../../models/staff/JobOpening');
const { StaffProfile } = require('../../models/staff/StaffProfile');
const { Notification } = require('../../models/auth/Notification');
const User = require('../../models/auth/User');
const { asyncHandler } = require('../../utils/asyncHandler');

function resolveCategory(role) {
  if (role === 'teacher') return 'Teaching Faculty';
  if (['principal', 'coordinator', 'hr', 'admin', 'super_admin'].includes(role)) return 'Leadership';
  return 'Non-Teaching & Ops';
}

function generateAppRef() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `JOB-2026-${num}`;
}

async function generateUniqueEmpCode() {
  const randomSuffix = Math.floor(400 + Math.random() * 599);
  const candidate = `EMP-0${randomSuffix}`;
  const exists = await User.exists({ empCode: candidate });
  if (!exists) return candidate;
  return `EMP-${Date.now().toString().slice(-5)}`;
}

// Public endpoint: Applicant submits from Landing Page (/careers) -> lands as Pending
const submitApplication = asyncHandler(async (req, res) => {
  const { role, email } = req.body;

  const opening = await JobOpening.findOne({ role }).lean();
  if (!opening || !opening.isOpen || opening.openingsCount <= 0) {
    return res.status(400).json({
      success: false,
      message: 'This role currently has no active openings.'
    });
  }

  // Prevent duplicate active pending applications for the same role
  const existingPending = await JobApplication.findOne({
    email,
    role,
    status: { $in: ['Pending', 'Interview Scheduled', 'Mock Test / Evaluation'] }
  }).lean();

  if (existingPending) {
    return res.status(409).json({
      success: false,
      message: `An active application (${existingPending.applicationId}) is already under review for this role.`
    });
  }

  let applicationId = generateAppRef();
  while (await JobApplication.exists({ applicationId })) {
    applicationId = generateAppRef();
  }

  const created = await JobApplication.create({
    ...req.body,
    applicationId,
    roleTitle: opening.shortTitle,
    department: opening.department,
    status: 'Pending'
  });

  await Notification.create({
    title: 'New Staff Application',
    message: `${created.fullName} applied for ${created.roleTitle} (${created.applicationId})`,
    type: 'application',
    targetRoles: ['super_admin', 'admin', 'hr', 'principal'],
    link: '/staff?tab=requests',
    refId: created.applicationId
  });

  res.status(201).json({
    success: true,
    message: `Application ${created.applicationId} submitted and sent for Admin review.`,
    data: {
      id: created._id,
      applicationId: created.applicationId,
      role: created.role,
      roleTitle: created.roleTitle,
      department: created.department,
      status: created.status,
      createdAt: created.createdAt
    }
  });
});

// Public endpoint: Track application status & interview details by Reference ID + Email
const trackApplication = asyncHandler(async (req, res) => {
  const { applicationId, email } = req.body;

  const app = await JobApplication.findOne({
    applicationId: applicationId.toUpperCase().trim(),
    email: email.toLowerCase().trim()
  })
    .select(
      'applicationId fullName role roleTitle department status interviewType interviewDate interviewMode meetingLink interviewVenue interviewerRemarks mockTestScore issuedEmpCode issuedEmail createdAt updatedAt'
    )
    .lean();

  if (!app) {
    return res.status(404).json({
      success: false,
      message: 'No matching application found. Verify your Reference ID and Email address.'
    });
  }

  res.status(200).json({
    success: true,
    data: app
  });
});

// Admin endpoint: List all applications with counts by stage
const getApplications = asyncHandler(async (req, res) => {
  const { status, role } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.status = status;
  if (role && role !== 'All') filter.role = role;

  const [applications, countsAgg] = await Promise.all([
    JobApplication.find(filter).sort({ createdAt: -1 }).lean(),
    JobApplication.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ])
  ]);

  const counts = {
    Pending: 0,
    'Interview Scheduled': 0,
    'Mock Test / Evaluation': 0,
    Approved: 0,
    Rejected: 0
  };
  countsAgg.forEach((c) => {
    counts[c._id] = c.count;
  });

  res.status(200).json({
    success: true,
    count: applications.length,
    counts,
    data: applications
  });
});

// Admin endpoint: Schedule Interview / Record Mock Test Evaluation / Reject
const updateApplicationStage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await JobApplication.findById(id);

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Application not found.'
    });
  }

  if (existing.status === 'Approved') {
    return res.status(400).json({
      success: false,
      message: 'Application is already approved with login credentials issued.'
    });
  }

  const updates = {
    ...req.body,
    reviewedBy: req.user._id
  };

  const updated = await JobApplication.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Updated ${updated.fullName} status to "${updated.status}".`,
    data: updated
  });
});

// Admin endpoint: Approve applicant & create real User login ID + password + full HR onboarding profile
const approveAndProvisionUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    fullName,
    phone,
    qualification,
    experience,
    assignedDept,
    assignedDesignation,
    assignedSubject,
    assignedClasses,
    salaryGross,
    joiningDate,
    policeVerified,
    pocso,
    officialEmail,
    password,
    empCode,
    mockTestScore,
    interviewerRemarks,
    decrementOpening
  } = req.body;

  const application = await JobApplication.findById(id);
  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Application not found.'
    });
  }

  if (application.status === 'Approved') {
    return res.status(400).json({
      success: false,
      message: `Already approved. Issued EMP ID: ${application.issuedEmpCode}`
    });
  }

  if (application.status === 'Pending' || application.status === 'Rejected') {
    return res.status(400).json({
      success: false,
      message: 'Please schedule the interview first before approving this application.'
    });
  }

  const hasSavedMarks = application.mockTestScore !== null && application.mockTestScore !== undefined;
  if (!hasSavedMarks && typeof mockTestScore !== 'number') {
    return res.status(400).json({
      success: false,
      message: 'Please enter interview evaluation marks (0-100) before approving.'
    });
  }

  const loginEmail = (officialEmail || application.email).toLowerCase().trim();
  const existingEmailUser = await User.findOne({ email: loginEmail }).lean();
  if (existingEmailUser) {
    return res.status(409).json({
      success: false,
      message: `A user account already exists with email "${loginEmail}". Choose another official login email.`
    });
  }

  const assignedEmpCode = empCode ? empCode.trim().toUpperCase() : await generateUniqueEmpCode();
  const existingCodeUser = await User.findOne({ empCode: assignedEmpCode }).lean();
  if (existingCodeUser) {
    return res.status(409).json({
      success: false,
      message: `Employee code "${assignedEmpCode}" is already assigned.`
    });
  }

  const finalName = fullName?.trim() || application.fullName;

  const createdUser = await User.create({
    name: finalName,
    email: loginEmail,
    password,
    role: application.role,
    empCode: assignedEmpCode,
    isActive: true
  });

  application.fullName = finalName;
  if (phone?.trim()) application.phone = phone.trim();
  if (qualification?.trim()) application.qualification = qualification.trim();
  if (experience?.trim()) application.experience = experience.trim();
  application.assignedDept = assignedDept?.trim() || application.department;
  application.assignedDesignation = assignedDesignation?.trim() || application.roleTitle;
  application.assignedSubject = assignedSubject?.trim() || application.specialization || '';
  application.assignedClasses = assignedClasses?.trim() || '';
  application.salaryGross = salaryGross?.trim() || '₹60,000';
  application.joiningDate = joiningDate?.trim() || '';
  if (policeVerified) application.policeVerified = policeVerified;
  if (pocso) application.pocso = pocso;

  application.status = 'Approved';
  application.issuedEmpCode = assignedEmpCode;
  application.issuedEmail = loginEmail;
  application.issuedUserId = createdUser._id;
  application.approvedAt = new Date();
  application.reviewedBy = req.user._id;
  if (typeof mockTestScore === 'number') application.mockTestScore = mockTestScore;
  if (typeof interviewerRemarks === 'string' && interviewerRemarks.trim()) {
    application.interviewerRemarks = interviewerRemarks.trim();
  }
  await application.save();

  // Create linked StaffProfile so approved staff appears in /api/staff & can update /my-profile
  await StaffProfile.create({
    user: createdUser._id,
    empCode: assignedEmpCode,
    name: finalName,
    email: loginEmail,
    phone: application.phone,
    role: application.role,
    category: resolveCategory(application.role),
    dept: application.assignedDept || application.department,
    designation: application.assignedDesignation || application.roleTitle,
    subject: application.assignedSubject || '',
    classes: application.assignedClasses || '',
    qualification: application.qualification,
    experience: application.experience,
    salaryGross: application.salaryGross || '₹60,000',
    joiningDate: application.joiningDate || new Date().toISOString().slice(0, 10),
    policeVerified: application.policeVerified || 'Verified',
    pocso: application.pocso || 'Certified',
    isActive: true,
    forceReset: true,
    lastPasswordSetAt: new Date()
  });

  if (decrementOpening) {
    const opening = await JobOpening.findOne({ role: application.role });
    if (opening && opening.openingsCount > 0) {
      opening.openingsCount = opening.openingsCount - 1;
      if (opening.openingsCount === 0) {
        opening.isOpen = false;
      }
      await opening.save();
    }
  }

  res.status(201).json({
    success: true,
    message: `Approved ${application.fullName} & issued credentials (${assignedEmpCode}).`,
    data: {
      application: application.toObject(),
      credentials: {
        empCode: assignedEmpCode,
        email: loginEmail,
        role: application.role,
        roleTitle: application.roleTitle,
        department: application.department
      }
    }
  });
});

module.exports = {
  submitApplication,
  trackApplication,
  getApplications,
  updateApplicationStage,
  approveAndProvisionUser
};
