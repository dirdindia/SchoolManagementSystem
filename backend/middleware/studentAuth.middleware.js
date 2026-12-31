const jwt = require('jsonwebtoken');
const { Student } = require('../models/students/Student');
const { asyncHandler } = require('../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird';

const protectStudent = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Please log in first.' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, JWT_SECRET);

  if (decoded.role !== 'student') {
    return res.status(403).json({ success: false, message: 'Forbidden: Student access required.' });
  }

  const student = await Student.findById(decoded.id).lean();
  if (!student || student.status !== 'Active') {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Student portal account inactive or not found.'
    });
  }

  req.student = student;
  next();
});

module.exports = { protectStudent };
