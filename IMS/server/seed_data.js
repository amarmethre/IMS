const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Connected');

  const User = require('./models/User');
  const Company = require('./models/Company');
  const Student = require('./models/Student');
  const Faculty = require('./models/Faculty');

  // 1. Verify Company User and Company document
  const companyUser = await User.findOne({ email: 'methreamar4@gmail.com' });
  if (companyUser) {
    await User.updateOne({ _id: companyUser._id }, { isVerified: true });
    console.log(`✅ Company user ${companyUser.email} isVerified set to true`);

    const companyDoc = await Company.findOne({ userId: companyUser._id });
    if (companyDoc) {
      await Company.updateOne({ _id: companyDoc._id }, { verified: true });
      console.log(`✅ Company doc for ${companyDoc.companyName} set verified to true`);
    } else {
      console.log(`⚠️ Company document not found for user ${companyUser._id}`);
    }
  } else {
    console.log(`⚠️ Company user methreamar4@gmail.com not found`);
  }

  // 2. Associate Student with Faculty
  const studentDoc = await Student.findOne().populate('userId'); // Get first student (Amar Methre)
  const facultyDoc = await Faculty.findOne().populate('userId'); // Get first faculty (Kishan)

  if (studentDoc && facultyDoc) {
    await Student.updateOne({ _id: studentDoc._id }, { assignedFaculty: facultyDoc._id });
    console.log(`✅ Student ${studentDoc.userId?.name} assigned to Faculty ${facultyDoc.userId?.name}`);

    // Update faculty menteeList
    if (!facultyDoc.menteeList.includes(studentDoc._id)) {
      await Faculty.updateOne({ _id: facultyDoc._id }, { $push: { menteeList: studentDoc._id } });
      console.log(`✅ Added Student ${studentDoc.userId?.name} to Faculty menteeList`);
    } else {
      console.log(`ℹ️ Student ${studentDoc.userId?.name} already in Faculty menteeList`);
    }
  } else {
    console.log(`⚠️ Student or Faculty document not found to assign`);
  }

  await mongoose.disconnect();
  console.log('Done!');
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
