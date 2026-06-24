const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  regNo: {
    type: String,
    required: [true, 'Please add a registration number'],
    unique: true,
  },
  department: {
    type: String,
    required: [true, 'Please add a department'],
  },
  semester: {
    type: Number,
    required: [true, 'Please add current semester'],
  },
  cgpa: {
    type: Number,
    required: [true, 'Please add CGPA'],
  },
  resume: {
    type: String, // URL to cloudinary
  },
  skills: {
    type: [String],
  },
  appliedInternships: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
    }
  ],
  assignedFaculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
  }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
