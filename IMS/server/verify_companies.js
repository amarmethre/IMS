const mongoose = require('mongoose');
require('dotenv').config();

const CompanySchema = new mongoose.Schema({ companyName: String, verified: Boolean }, { strict: false });
const Company = mongoose.model('Company', CompanySchema);

async function fix() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ims';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB:', uri);

  const result = await Company.updateMany({}, { $set: { verified: true } });
  console.log('Updated ' + result.modifiedCount + ' companies to verified=true');

  const all = await Company.find({}, 'companyName verified');
  all.forEach(c => console.log(' -> ' + c.companyName + ' | verified: ' + c.verified));

  await mongoose.disconnect();
  console.log('Done!');
}

fix().catch(console.error);
