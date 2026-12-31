const { ComplianceDoc } = require('../models/school/ComplianceDoc');
const { Notification } = require('../models/auth/Notification');

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const EXPIRY_ALERT_WINDOW_DAYS = 30;
const TARGET_ROLES = ['super_admin', 'admin', 'principal', 'coordinator'];

function getTodayUtcMs() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

function parseDateUtcMs(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const utc = Date.UTC(year, month, day);
  return Number.isNaN(utc) ? null : utc;
}

function computeDaysLeft(expiryDateStr) {
  const expiryMs = parseDateUtcMs(expiryDateStr);
  if (expiryMs === null) return null;
  return Math.ceil((expiryMs - getTodayUtcMs()) / MS_PER_DAY);
}

async function clearComplianceAlertsForDoc(docId) {
  if (!docId) return;
  await Notification.deleteMany({
    refId: { $regex: `^compliance-(?:expiring|expired)-${docId}-` }
  });
}

async function syncComplianceExpiryAlerts() {
  const docs = await ComplianceDoc.find({
    expiryDate: { $ne: '' },
    status: { $ne: 'Permanent' }
  }).lean();

  for (const doc of docs) {
    const daysLeft = computeDaysLeft(doc.expiryDate);
    if (daysLeft === null) continue;

    if (daysLeft < 0) {
      if (doc.status !== 'Expired') {
        await ComplianceDoc.updateOne({ _id: doc._id }, { $set: { status: 'Expired' } });
      }
      const refId = `compliance-expired-${doc._id}-${doc.expiryDate}`;
      const exists = await Notification.exists({ refId });
      if (!exists) {
        const ago = Math.abs(daysLeft);
        await Notification.create({
          title: `Certificate Expired: ${doc.title}`,
          message: `${doc.title} expired ${ago} day${ago === 1 ? '' : 's'} ago (${doc.expiryDate}). Please renew immediately.`,
          type: 'system',
          targetRoles: TARGET_ROLES,
          link: '/udise',
          refId
        });
      }
    } else if (daysLeft <= EXPIRY_ALERT_WINDOW_DAYS) {
      if (doc.status === 'Valid') {
        await ComplianceDoc.updateOne({ _id: doc._id }, { $set: { status: 'Expiring Soon' } });
      }
      const refId = `compliance-expiring-${doc._id}-${doc.expiryDate}`;
      const exists = await Notification.exists({ refId });
      if (!exists) {
        const whenText = daysLeft === 0 ? 'today' : `in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`;
        await Notification.create({
          title: `NOC Expiring Soon: ${doc.title}`,
          message: `${doc.title} expires ${whenText} (${doc.expiryDate}). Please schedule renewal.`,
          type: 'system',
          targetRoles: TARGET_ROLES,
          link: '/udise',
          refId
        });
      }
    }
  }
}

module.exports = {
  syncComplianceExpiryAlerts,
  clearComplianceAlertsForDoc
};
