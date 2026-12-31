const jwt = require('jsonwebtoken');
const User = require('../models/auth/User');
const { asyncHandler } = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Missing Bearer token.' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird');

  // .lean() skips Mongoose hydration overhead for high-throughput auth checks
  const user = await User.findById(decoded.id).select('_id name email role empCode isActive').lean();
  if (!user || !user.isActive) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Account inactive or not found.' });
  }

  req.user = user;
  next();
});

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Forbidden: Role "${req.user?.role || 'unknown'}" lacks permission.`
    });
  }
  next();
};

module.exports = { protect, authorizeRoles };
