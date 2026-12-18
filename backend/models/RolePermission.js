const mongoose = require('mongoose');

const SYSTEM_ROLE_KEYS = [
  'super_admin',
  'admin',
  'principal',
  'teacher',
  'accountant',
  'hr',
  'reception',
  'coordinator',
  'exam_controller',
  'librarian',
  'transport',
  'hostel',
  'inventory',
  'health'
];

const rolePermissionSchema = new mongoose.Schema(
  {
    roleKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      enum: SYSTEM_ROLE_KEYS
    },
    roleLabel: {
      type: String,
      required: true,
      trim: true
    },
    scope: {
      type: String,
      trim: true,
      default: 'Department Only'
    },
    view: {
      type: Boolean,
      default: true
    },
    create: {
      type: Boolean,
      default: false
    },
    edit: {
      type: Boolean,
      default: false
    },
    approve: {
      type: Boolean,
      default: false
    },
    exportData: {
      type: Boolean,
      default: false
    },
    maxWaiver: {
      type: String,
      trim: true,
      default: '₹0 (Disabled)'
    },
    backDateDays: {
      type: String,
      trim: true,
      default: '0 Days (Locked)'
    },
    piiMasked: {
      type: Boolean,
      default: true
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

rolePermissionSchema.index({ approve: 1, roleKey: 1 });

module.exports = {
  RolePermission: mongoose.model('RolePermission', rolePermissionSchema),
  SYSTEM_ROLE_KEYS
};
