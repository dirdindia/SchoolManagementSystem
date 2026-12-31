const User = require('../../models/auth/User');
const { StaffProfile } = require('../../models/staff/StaffProfile');
const { asyncHandler } = require('../../utils/asyncHandler');

function resolveCategory(role) {
  if (role === 'teacher') return 'Teaching Faculty';
  if (['principal', 'coordinator', 'hr', 'admin', 'super_admin'].includes(role)) return 'Leadership';
  return 'Non-Teaching & Ops';
}

async function generateEmpCode() {
  const randomCode = `EMP-0${Math.floor(400 + Math.random() * 599)}`;
  const exists = await User.exists({ empCode: randomCode });
  if (!exists) return randomCode;
  return `EMP-${Date.now().toString().slice(-5)}`;
}

// GET /api/staff?page=1&limit=8&search=&category=&role=&status=
const listStaff = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 8));
  const skip = (page - 1) * limit;

  const filter = {};
  const { search, category, role, status } = req.query;

  if (category && category !== 'All') filter.category = category;
  if (role && role !== 'All') filter.role = role;
  if (status === 'Active') filter.isActive = true;
  if (status === 'Suspended') filter.isActive = false;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: regex },
      { empCode: regex },
      { email: regex },
      { dept: regex },
      { designation: regex },
      { subject: regex }
    ];
  }

  const [rows, total, totalAll, activeCount, teacherCount] = await Promise.all([
    StaffProfile.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    StaffProfile.countDocuments(filter),
    StaffProfile.countDocuments({}),
    StaffProfile.countDocuments({ isActive: true }),
    StaffProfile.countDocuments({ role: 'teacher' })
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    data: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    },
    stats: {
      totalAll,
      activeCount,
      teacherCount,
      deptStaffCount: Math.max(0, totalAll - teacherCount)
    }
  });
});

// POST /api/staff (Direct hire + create User login + StaffProfile)
const createStaffAndLogin = asyncHandler(async (req, res) => {
  const {
    role, name, dept, designation, subject, classes, qualification,
    experience, phone, email, password, empCode, salaryGross,
    joiningDate, policeVerified, pocso, forceReset
  } = req.body;

  const cleanEmail = email.toLowerCase().trim();
  if (await User.exists({ email: cleanEmail })) {
    return res.status(409).json({
      success: false,
      message: `Email "${cleanEmail}" is already registered.`
    });
  }

  const finalEmpCode = empCode ? empCode.trim().toUpperCase() : await generateEmpCode();
  if (await User.exists({ empCode: finalEmpCode })) {
    return res.status(409).json({
      success: false,
      message: `Employee ID "${finalEmpCode}" already exists.`
    });
  }

  const user = await User.create({
    name: name.trim(),
    email: cleanEmail,
    password,
    role,
    empCode: finalEmpCode,
    isActive: true
  });

  const profile = await StaffProfile.create({
    user: user._id,
    empCode: finalEmpCode,
    name: name.trim(),
    email: cleanEmail,
    phone: phone.trim(),
    role,
    category: resolveCategory(role),
    dept: dept.trim(),
    designation: designation?.trim() || (role === 'teacher' ? `${subject || 'Subject'} Faculty` : dept.trim()),
    subject: subject?.trim() || '',
    classes: classes?.trim() || '',
    qualification: qualification?.trim() || '',
    experience: experience?.trim() || '',
    salaryGross: salaryGross?.trim() || '₹55,000',
    joiningDate: joiningDate || new Date().toISOString().slice(0, 10),
    policeVerified,
    pocso,
    isActive: true,
    forceReset: Boolean(forceReset),
    lastPasswordSetAt: new Date()
  });

  res.status(201).json({
    success: true,
    message: `Staff onboarded & login created (${finalEmpCode}).`,
    data: profile.toObject()
  });
});

// PUT /api/staff/:id (Admin updates staff details or suspends/activates access)
const updateStaffByAdmin = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const profile = await StaffProfile.findById(id);

  if (!profile) {
    return res.status(404).json({ success: false, message: 'Staff record not found.' });
  }

  Object.assign(profile, req.body);
  await profile.save();

  const userSync = {};
  if (typeof req.body.isActive === 'boolean') userSync.isActive = req.body.isActive;
  if (req.body.name) userSync.name = req.body.name;
  if (Object.keys(userSync).length > 0) {
    await User.updateOne({ _id: profile.user }, { $set: userSync });
  }

  res.status(200).json({
    success: true,
    message: `Updated ${profile.name} (${profile.empCode}).`,
    data: profile.toObject()
  });
});

// PATCH /api/staff/:id/reset-password
const resetStaffPassword = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  const profile = await StaffProfile.findById(id);
  if (!profile) {
    return res.status(404).json({ success: false, message: 'Staff record not found.' });
  }

  const user = await User.findById(profile.user);
  if (!user) {
    return res.status(404).json({ success: false, message: 'Linked user account not found.' });
  }

  user.password = password;
  await user.save();

  profile.forceReset = true;
  profile.lastPasswordSetAt = new Date();
  await profile.save();

  res.status(200).json({
    success: true,
    message: `Password reset for ${profile.name} (${profile.email}).`,
    data: profile.toObject()
  });
});

// GET /api/staff/me/profile (Logged-in staff fetches their own profile & extended details)
const getMyProfile = asyncHandler(async (req, res) => {
  let profile = await StaffProfile.findOne({ user: req.user._id }).lean();

  if (!profile) {
    // Auto-create clean profile shell if user (like default Super Admin) didn't have one yet
    const created = await StaffProfile.create({
      user: req.user._id,
      empCode: req.user.empCode || 'EMP-ADMIN',
      name: req.user.name,
      email: req.user.email,
      phone: '+91 98000-00000',
      role: req.user.role,
      category: resolveCategory(req.user.role),
      dept: 'Administration',
      designation: req.user.role === 'super_admin' ? 'School Super Admin' : req.user.role,
      isActive: true,
      forceReset: false
    });
    profile = created.toObject();
  }

  res.status(200).json({ success: true, data: profile });
});

// PUT /api/staff/me/profile (Logged-in staff updates their own profile & remaining personal details)
const updateMyProfile = asyncHandler(async (req, res) => {
  const { newPassword, ...profileFields } = req.body;

  let profile = await StaffProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = await StaffProfile.create({
      user: req.user._id,
      empCode: req.user.empCode || 'EMP-ADMIN',
      name: req.user.name,
      email: req.user.email,
      phone: profileFields.phone || '+91 98000-00000',
      role: req.user.role,
      category: resolveCategory(req.user.role),
      dept: 'Administration',
      designation: req.user.role
    });
  }

  Object.assign(profile, profileFields);
  if (newPassword) {
    const user = await User.findById(req.user._id);
    if (user) {
      user.password = newPassword;
      if (profileFields.name) user.name = profileFields.name;
      await user.save();
    }
    profile.forceReset = false;
    profile.lastPasswordSetAt = new Date();
  } else if (profileFields.name) {
    await User.updateOne({ _id: req.user._id }, { $set: { name: profileFields.name } });
  }

  await profile.save();

  res.status(200).json({
    success: true,
    message: 'Your profile and personal details have been updated.',
    data: profile.toObject()
  });
});

module.exports = {
  listStaff,
  createStaffAndLogin,
  updateStaffByAdmin,
  resetStaffPassword,
  getMyProfile,
  updateMyProfile
};
