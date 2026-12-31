const jwt = require('jsonwebtoken');
const User = require('../../models/auth/User');
const { asyncHandler } = require('../../utils/asyncHandler');

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password name email role empCode isActive');
  if (!user || !user.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.'
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.'
    });
  }

  await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
  const token = signToken(user);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      empCode: user.empCode
    }
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, empCode } = req.body;
  const user = await User.create({ name, email, password, role, empCode });

  res.status(201).json({
    success: true,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      empCode: user.empCode
    }
  });
});

module.exports = { login, getMe, createUser };
