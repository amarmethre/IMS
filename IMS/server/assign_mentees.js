const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Student = require('./models/Student');
const Faculty = require('./models/Faculty');

async function assignMentees() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ims';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB\n');

  // Get all faculty users
  const facultyUsers = await User.find({ role: 'faculty' });
  console.log('Faculty users:', facultyUsers.map(f => f.name + ' | ' + f._id));

  // Get all student users
  const studentUsers = await User.find({ role: 'student' });
  console.log('Student users:', studentUsers.map(s => s.name + ' | ' + s._id));

  // Get faculty profiles
  const facultyProfiles = await Faculty.find();
  console.log('\nFaculty profiles:', facultyProfiles.map(f => 'userId:' + f.userId + ' | _id:' + f._id + ' | menteeList:' + f.menteeList));

  // Get student profiles
  const studentProfiles = await Student.find();
  console.log('Student profiles:', studentProfiles.map(s => 'userId:' + s.userId + ' | _id:' + s._id + ' | assignedFaculty:' + s.assignedFaculty));

  if (!facultyProfiles.length) {
    console.log('\n⚠️  No faculty profiles found! Creating one...');
    const kishanUser = facultyUsers[0];
    if (!kishanUser) { console.log('No faculty user found either!'); await mongoose.disconnect(); return; }
    const newFaculty = await Faculty.create({
      userId: kishanUser._id,
      department: 'Computer Science',
      designation: 'Assistant Professor',
      menteeList: [],
    });
    console.log('Created faculty profile:', newFaculty._id);
    facultyProfiles.push(newFaculty);
  }

  if (!studentProfiles.length) {
    console.log('\n⚠️  No student profiles found! Creating one...');
    const studentUser = studentUsers[0];
    if (!studentUser) { console.log('No student user found!'); await mongoose.disconnect(); return; }
    const newStudent = await Student.create({
      userId: studentUser._id,
      regNo: 'REG2024001',
      department: 'Computer Science',
      semester: 6,
      cgpa: 8.5,
      skills: ['JavaScript', 'React', 'Node.js'],
    });
    console.log('Created student profile:', newStudent._id);
    studentProfiles.push(newStudent);
  }

  // Use first faculty (Kishan) and first student (Amar)
  const faculty = facultyProfiles[0];
  const student = studentProfiles[0];

  console.log('\n=== ASSIGNING ===');
  console.log('Faculty:', faculty._id, '| Student:', student._id);

  // Set assignedFaculty on student
  await Student.updateOne({ _id: student._id }, { $set: { assignedFaculty: faculty._id } });
  console.log('✅ Set student.assignedFaculty =', faculty._id);

  // Add student to faculty's menteeList (avoid duplicates)
  await Faculty.updateOne(
    { _id: faculty._id },
    { $addToSet: { menteeList: student._id } }
  );
  console.log('✅ Added student to faculty.menteeList');

  // Verify
  const updatedFaculty = await Faculty.findById(faculty._id);
  const updatedStudent = await Student.findById(student._id);
  console.log('\n=== VERIFIED ===');
  console.log('Faculty menteeList:', updatedFaculty.menteeList);
  console.log('Student assignedFaculty:', updatedStudent.assignedFaculty);

  await mongoose.disconnect();
  console.log('\nDone! ✅');
}

assignMentees().catch(console.error);
