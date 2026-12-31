const User = require('../models/auth/User');

async function seedDefaultSuperAdmin() {
  const email = (process.env.DEFAULT_ADMIN_EMAIL || 'admin@gmail.com').toLowerCase().trim();
  const password = process.env.DEFAULT_ADMIN_PASSWORD || 'admin@123';
  const name = process.env.DEFAULT_ADMIN_NAME || 'Super Admin';

  const existing = await User.findOne({ email }).select('_id role');
  if (!existing) {
    await User.create({
      name,
      email,
      password,
      role: 'super_admin',
      empCode: 'ADM-0001',
      isActive: true
    });
    console.log(`Seeded default Super Admin account: ${email}`);
  } else if (existing.role !== 'super_admin') {
    await User.updateOne({ _id: existing._id }, { $set: { role: 'super_admin', isActive: true } });
  }

  const examEmail = (process.env.DEFAULT_EXAM_EMAIL || 'exam@gmail.com').toLowerCase().trim();
  const examPassword = process.env.DEFAULT_EXAM_PASSWORD || 'exam@123';
  const existingExam = await User.findOne({ email: examEmail }).select('_id role');
  if (!existingExam) {
    await User.create({
      name: 'Exam Controller',
      email: examEmail,
      password: examPassword,
      role: 'exam_controller',
      empCode: 'EXM-0001',
      isActive: true
    });
    console.log(`Seeded default Exam Controller account: ${examEmail}`);
  }
}

module.exports = { seedDefaultSuperAdmin };
