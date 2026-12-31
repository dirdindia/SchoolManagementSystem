const mongoose = require('mongoose');

const APPROVAL_CATEGORIES = ['Finance', 'Academic', 'HR & Leave', 'Compliance'];
const WORKFLOW_EVENT_KEYS = ['STAFF_LEAVE', 'TC_ISSUE', 'FEE_CONCESSION', 'BACKDATE_UNLOCK', 'CUSTOM'];
const INTEGRATION_CATEGORIES = ['Payment', 'Messaging', 'Transport & RFID', 'Gov & Compliance', 'Other'];
const INTEGRATION_STATUSES = ['Not Configured', 'Configured', 'Paused'];

const approvalRuleSchema = new mongoose.Schema(
  {
    eventKey: {
      type: String,
      enum: WORKFLOW_EVENT_KEYS,
      default: 'CUSTOM'
    },
    triggerName: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    category: {
      type: String,
      enum: APPROVAL_CATEGORIES,
      default: 'Finance'
    },
    thresholdValue: {
      type: Number,
      default: 0,
      min: 0
    },
    level1Verifier: {
      type: String,
      trim: true,
      default: ''
    },
    level2Approver: {
      type: String,
      trim: true,
      default: ''
    },
    slaText: {
      type: String,
      trim: true,
      default: '24 Hours'
    },
    escalationTo: {
      type: String,
      trim: true,
      default: 'Super Admin'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

approvalRuleSchema.index({ category: 1, isActive: 1 });

const integrationConfigSchema = new mongoose.Schema(
  {
    providerKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: INTEGRATION_CATEGORIES,
      default: 'Payment'
    },
    status: {
      type: String,
      enum: INTEGRATION_STATUSES,
      default: 'Not Configured'
    },
    endpointOrId: {
      type: String,
      trim: true,
      default: ''
    },
    quietHoursOrSchedule: {
      type: String,
      trim: true,
      default: ''
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    isEnabled: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

integrationConfigSchema.index({ category: 1, isEnabled: 1 });

module.exports = {
  ApprovalRule: mongoose.model('ApprovalRule', approvalRuleSchema),
  IntegrationConfig: mongoose.model('IntegrationConfig', integrationConfigSchema),
  APPROVAL_CATEGORIES,
  WORKFLOW_EVENT_KEYS,
  INTEGRATION_CATEGORIES,
  INTEGRATION_STATUSES
};
