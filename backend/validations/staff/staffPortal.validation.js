const Joi = require('joi');

const staffLoginSchema = Joi.object({
  identifier: Joi.string().trim().required().messages({
    'any.required': 'Email, Mobile number, or Employee Code is required',
    'string.empty': 'Email, Mobile number, or Employee Code is required'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required'
  })
});

const saveAttendanceSchema = Joi.object({
  financialYearId: Joi.string().required(),
  date: Joi.string().trim().required(),
  classId: Joi.string().required(),
  sectionName: Joi.string().trim().required(),
  mode: Joi.string().valid('daily', 'period').default('daily'),
  slotNo: Joi.number().integer().min(0).max(15).default(0),
  subjectName: Joi.string().allow('').optional(),
  records: Joi.array()
    .items(
      Joi.object({
        studentId: Joi.string().required(),
        status: Joi.string().valid('P', 'A', 'L', 'LV').required(),
        remarks: Joi.string().allow('').max(200).optional()
      })
    )
    .min(1)
    .required()
});

const createHomeworkSchema = Joi.object({
  financialYearId: Joi.string().required(),
  classId: Joi.string().required(),
  sectionName: Joi.string().trim().required(),
  subjectName: Joi.string().trim().required(),
  title: Joi.string().trim().min(2).max(180).required(),
  description: Joi.string().allow('').max(1500).optional(),
  dueDate: Joi.string().trim().required()
});

const reviewLeaveSchema = Joi.object({
  status: Joi.string().valid('Approved', 'Rejected').required(),
  remarks: Joi.string().allow('').max(300).optional()
});

const staffChangePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).max(64).required().messages({
    'string.min': 'New password must be at least 6 characters'
  })
});

const staffLeaveSchema = Joi.object({
  financialYearId: Joi.string().required(),
  leaveType: Joi.string().valid('Casual', 'Medical', 'Earned', 'Duty', 'Other').default('Casual'),
  fromDate: Joi.string().trim().required(),
  toDate: Joi.string().trim().required(),
  reason: Joi.string().trim().min(3).max(500).required()
});

const updateStaffProfileSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim().optional(),
  phone: Joi.string().min(7).max(24).trim().optional(),
  alternatePhone: Joi.string().allow('').max(24).trim().optional(),
  dateOfBirth: Joi.string().allow('').max(30).trim().optional(),
  gender: Joi.string().allow('').max(20).trim().optional(),
  maritalStatus: Joi.string().allow('').max(24).trim().optional(),
  nationality: Joi.string().allow('').max(40).trim().optional(),
  guardianOrSpouseName: Joi.string().allow('').max(100).trim().optional(),
  bloodGroup: Joi.string().allow('').max(12).trim().optional(),
  bio: Joi.string().allow('').max(600).trim().optional(),

  address: Joi.string().allow('').max(300).trim().optional(),
  currentCity: Joi.string().allow('').max(80).trim().optional(),
  currentState: Joi.string().allow('').max(80).trim().optional(),
  currentPin: Joi.string().allow('').max(12).trim().optional(),
  permanentAddress: Joi.string().allow('').max(300).trim().optional(),
  emergencyContactName: Joi.string().allow('').max(100).trim().optional(),
  emergencyRelation: Joi.string().allow('').max(40).trim().optional(),
  emergencyContact: Joi.string().allow('').max(60).trim().optional(),

  qualification: Joi.string().allow('').max(150).trim().optional(),
  specialization: Joi.string().allow('').max(150).trim().optional(),
  universityName: Joi.string().allow('').max(150).trim().optional(),
  passingYear: Joi.string().allow('').max(12).trim().optional(),
  gradeOrPercentage: Joi.string().allow('').max(30).trim().optional(),
  teachingCertificateType: Joi.string().allow('').max(60).trim().optional(),
  ctetQualified: Joi.string().allow('').max(12).trim().optional(),
  ctetRollNo: Joi.string().allow('').max(60).trim().optional(),
  experience: Joi.string().allow('').max(60).trim().optional(),
  previousSchool: Joi.string().allow('').max(150).trim().optional(),
  languagesKnown: Joi.string().allow('').max(150).trim().optional(),

  bankAccountHolder: Joi.string().allow('').max(100).trim().optional(),
  bankName: Joi.string().allow('').max(100).trim().optional(),
  bankBranch: Joi.string().allow('').max(100).trim().optional(),
  bankAccountNumber: Joi.string().allow('').max(30).trim().optional(),
  ifscCode: Joi.string().allow('').max(16).uppercase().trim().optional(),
  bankAccountType: Joi.string().allow('').max(24).trim().optional(),
  bankLast4: Joi.string().allow('').max(8).trim().optional(),
  panNumber: Joi.string().allow('').max(16).uppercase().trim().optional(),
  aadhaarLast4: Joi.string().allow('').max(16).trim().optional(),
  uanNumber: Joi.string().allow('').max(30).trim().optional(),
  esiNumber: Joi.string().allow('').max(30).trim().optional()
});

module.exports = {
  staffLoginSchema,
  saveAttendanceSchema,
  createHomeworkSchema,
  reviewLeaveSchema,
  staffChangePasswordSchema,
  staffLeaveSchema,
  updateStaffProfileSchema
};
