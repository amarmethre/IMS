const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Student = require('./models/Student');
const Faculty = require('./models/Faculty');

async function fix() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ims';
  await mongoose.connect(uri);
  console.log('Connected\n');

  // Get all faculty users
  const facultyUsers = await User.find({ role: 'faculty' });
  console.log('Faculty users:');
  facultyUsers.forEach(f => console.log('  ' + f.name + ' | userId: ' + f._id));

  // Get all faculty profiles
  let facultyProfiles = await Faculty.find();
  console.log('\nExisting Faculty profiles:');
  facultyProfiles.forEach(f => console.log('  _id: ' + f._id + ' | userId: ' + f.userId + ' | mentees: ' + f.menteeList.length));

  // Delete any mismatched faculty profiles (ones without matching users)
  for (const profile of facultyProfiles) {
    const matchingUser = facultyUsers.find(u => u._id.toString() === profile.userId.toString());
    if (!matchingUser) {
      console.log('Removing orphaned faculty profile:', profile._id);
      await Faculty.deleteOne({ _id: profile._id });
    }
  }

  // Create faculty profiles for each faculty user if not already present
  for (const fUser of facultyUsers) {
    const existing = await Faculty.findOne({ userId: fUser._id });
    if (!existing) {
      console.log('Creating faculty profile for:', fUser.name, fUser._id);
      await Faculty.create({
        userId: fUser._id,
        department: 'Computer Science',
        designation: 'Assistant Professor',
        menteeList: [],
      });
    } else {
      console.log('Faculty profile already exists for:', fUser.name, '| profile _id:', existing._id);
    }
  }

  // Now reassign all students to the first Kishan faculty profile
  const kishanUser = facultyUsers[0]; // First Kishan
  const kishanFaculty = await Faculty.findOne({ userId: kishanUser._id });
  console.log('\nUsing Kishan faculty profile _id:', kishanFaculty._id, '(userId:', kishanUser._id + ')');

  const students = await Student.find();
  console.log('\nAssigning students:');
  for (const student of students) {
    await Student.updateOne({ _id: student._id }, { $set: { assignedFaculty: kishanFaculty._id } });
    await Faculty.updateOne({ _id: kishanFaculty._id }, { $addToSet: { menteeList: student._id } });
    console.log('  Assigned student:', student._id, 'to faculty:', kishanFaculty._id);
  }

  // Final verification
  console.log('\n=== FINAL STATE ===');
  const allFaculty = await Faculty.find().populate('userId', 'name');
  allFaculty.forEach(f => console.log('Faculty:', f.userId?.name, '| _id:', f._id, '| mentees:', f.menteeList));

  const allStudents = await Student.find().populate('userId', 'name').populate('assignedFaculty');
  allStudents.forEach(s => {
    const fName = s.assignedFaculty?.userId ? '(Faculty _id:' + s.assignedFaculty._id + ')' : 'NONE';
    console.log('Student:', s.userId?.name, '| assignedFaculty:', fName);
  });

  await mongoose.disconnect();
  console.log('\nAll done! ✅');
}

fix().catch(console.error);
