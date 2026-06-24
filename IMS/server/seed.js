/**
 * Seed Script — Creates an Admin user and optionally verifies all companies
 * Run with: node seed.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Connected');

  const User = require('./models/User');
  const Company = require('./models/Company');

  // --- Create Admin User ---
  const existing = await User.findOne({ email: 'admin@ims.com' });
  if (existing) {
    console.log('Admin already exists:', existing.email);
  } else {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    const admin = await User.create({
      name: 'IMS Admin',
      email: 'admin@ims.com',
      password: hashedPassword,
      role: 'admin',
      isVerified: true,
    });
    console.log('✅ Admin created:', admin.email, '| Password: admin123');
  }

  // --- Verify all pending companies ---
  const result = await Company.updateMany({ verified: false }, { verified: true });
  console.log(`✅ Verified ${result.modifiedCount} company(ies)`);

  await mongoose.disconnect();
  console.log('Done!');
};

run().catch((err) => { console.error(err); process.exit(1); });
