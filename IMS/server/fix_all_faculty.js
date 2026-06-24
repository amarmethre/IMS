const mongoose = require('mongoose');
require('dotenv').config();

const Student = require('./models/Student');
const Faculty = require('./models/Faculty');

async function fixAll() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ims';
  await mongoose.connect(uri);
  console.log('Connected\n');

  const student = await Student.findOne();
  if (!student) { console.log('No student found!'); await mongoose.disconnect(); return; }

  const allFaculty = await Faculty.find();
  console.log('Found', allFaculty.length, 'faculty profiles');

  // Assign student to ALL faculty profiles (since we don't know which one Kishan uses)
  for (const faculty of allFaculty) {
    await Faculty.updateOne({ _id: faculty._id }, { $addToSet: { menteeList: student._id } });
    console.log('  Added student to faculty profile:', faculty._id, '(userId:', faculty.userId + ')');
  }

  // Set student's assignedFaculty to all of them one by one (last one wins, pick first)
  const primaryFaculty = allFaculty[0];
  await Student.updateOne({ _id: student._id }, { $set: { assignedFaculty: primaryFaculty._id } });
  console.log('\nStudent assignedFaculty set to:', primaryFaculty._id);

  // Verify
  const updatedStudent = await Student.findById(student._id);
  const updatedFaculties = await Faculty.find();
  console.log('\n=== RESULT ===');
  console.log('Student assignedFaculty:', updatedStudent.assignedFaculty);
  updatedFaculties.forEach(f => console.log('Faculty', f._id, 'menteeList:', f.menteeList));

  await mongoose.disconnect();
  console.log('\nDone! ✅');
}

fixAll().catch(console.error);
