const mongoose = require('mongoose');
require('dotenv').config();

const UserSchema = new mongoose.Schema({ name: String, email: String, role: String }, { strict: false });
const CompanySchema = new mongoose.Schema({ companyName: String, verified: Boolean, userId: mongoose.Schema.Types.ObjectId }, { strict: false });

const User = mongoose.model('User', UserSchema);
const Company = mongoose.model('Company', CompanySchema);

async function check() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ims';
  await mongoose.connect(uri);
  console.log('=== ALL USERS (company role) ===');
  const users = await User.find({ role: 'company' }, 'name email role');
  users.forEach(u => console.log(' User: ' + u.name + ' | ' + u.email + ' | _id: ' + u._id));

  console.log('\n=== ALL COMPANIES ===');
  const companies = await Company.find({}, 'companyName verified userId');
  companies.forEach(c => console.log(' Company: ' + c.companyName + ' | verified: ' + c.verified + ' | userId: ' + c.userId));

  await mongoose.disconnect();
}
check().catch(console.error);
