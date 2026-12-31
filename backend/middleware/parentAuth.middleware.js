const jwt = require('jsonwebtoken');
const { Student } = require('../models/students/Student');
const { asyncHandler } = require('../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird';

const protectParent = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Please log in first.' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, JWT_SECRET);

  if (decoded.role !== 'parent') {
    return res.status(403).json({ success: false, message: 'Forbidden: Parent access required.' });
  }

  const allowedIds = (decoded.childIds && decoded.childIds.length ? decoded.childIds : [decoded.id]).map(String);
  const requestedChildId = String(req.headers['x-child-id'] || req.query.childId || decoded.id);

  if (!allowedIds.includes(requestedChildId)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You are not authorized to view this student profile.'
    });
  }

  const children = await Student.find({ _id: { $in: allowedIds }, status: 'Active' }).lean();
  const activeChild = children.find((c) => String(c._id) === requestedChildId) || children[0] || null;

  if (!activeChild) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Linked student account inactive or not found.'
    });
  }

  req.student = activeChild;
  req.parentChildren = children;
  req.guardianName =
    decoded.guardianName || activeChild.guardianName || activeChild.fatherName || activeChild.motherName || 'Parent';
  next();
});

module.exports = { protectParent };
