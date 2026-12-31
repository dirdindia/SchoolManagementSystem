const express = require('express');
const {
  getGradingScales,
  createGradeRule,
  updateGradeRule,
  deleteGradeRule,
  loadDefaultCbsePreset
} = require('../../controllers/academics/grading.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { gradeRuleSchema } = require('../../validations/academics/grading.validation');

const router = express.Router();
const setupRoles = authorizeRoles('super_admin', 'admin', 'principal', 'exam_controller', 'coordinator');

router.get('/', protect, getGradingScales);
router.post('/load-defaults', protect, setupRoles, loadDefaultCbsePreset);

router.post('/scales', protect, setupRoles, validate(gradeRuleSchema), createGradeRule);
router.put('/scales/:id', protect, setupRoles, validate(gradeRuleSchema), updateGradeRule);
router.delete('/scales/:id', protect, setupRoles, deleteGradeRule);

module.exports = router;
