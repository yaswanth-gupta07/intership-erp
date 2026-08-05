import 'dotenv/config';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { getModel } from '../models/catalog.js';

async function seed() {
  await connectDB();

  const email = process.env.SUPER_ADMIN_EMAIL;
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are required');
  }
  if (String(password).length < 8) {
    throw new Error('SUPER_ADMIN_PASSWORD must be at least 8 characters');
  }

  let admin = await User.findOne({
    email: String(email).toLowerCase().trim(),
    $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }],
  }).select('+password');

  if (!admin) {
    admin = await User.create({
      name: process.env.SUPER_ADMIN_NAME || 'Super Administrator',
      email,
      password,
      role: 'super_admin',
      status: 'active',
      emailVerified: true,
      permissions: ['*'],
    });
    console.log('Created Super Admin:', admin.email);
  } else {
    admin.name = process.env.SUPER_ADMIN_NAME || admin.name;
    admin.role = 'super_admin';
    admin.status = 'active';
    admin.emailVerified = true;
    admin.permissions = ['*'];
    admin.password = password;
    await admin.save();
    console.log('Updated Super Admin:', admin.email);
  }

  await getModel('SystemSetting').findOneAndUpdate(
    { key: 'institution' },
    {
      key: 'institution',
      category: 'general',
      value: { name: process.env.INSTITUTION_NAME || 'Edu Manage Pro' },
    },
    { upsert: true, new: true },
  );

  console.log('Bootstrap complete');
  console.log('Login portal: /super-admin/login');
  console.log('Email:', email);
  process.exit(0);
}

seed().catch((e) => {
  console.error('Seed failed:', e.message);
  process.exit(1);
});
