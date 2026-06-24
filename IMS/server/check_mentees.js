const mongoose = require('mongoose');
require('dotenv').config();

const UserSchema = new mongoose.Schema({ name: String, email: String, role: String }, { strict: false });
const StudentSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, mentor: mongoose.Schema.Types.ObjectId, name: String }, { strict: false });

const User = mongoose.model('User', UserSchema);
const Student = mongoose.model('Student', StudentSchema);

async function check() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ims';
  await mongoose.connect(uri);

  console.log('=== FACULTY USERS ===');
  const faculty = await User.find({ role: 'faculty' }, 'name email _id');
  faculty.forEach(f => console.log('Faculty: ' + f.name + ' | ' + f.email + ' | _id: ' + f._id));

  console.log('\n=== STUDENT USERS ===');
  const students = await User.find({ role: 'student' }, 'name email _id');
  students.forEach(s => console.log('Student user: ' + s.name + ' | ' + s._id));

  console.log('\n=== STUDENT PROFILES ===');
  const profiles = await Student.find({}, 'name userId mentor');
  profiles.forEach(s => console.log('Student profile: ' + s.name + ' | userId: ' + s.userId + ' | mentor: ' + s.mentor));

  await mongoose.disconnect();
}
check().catch(console.error);
