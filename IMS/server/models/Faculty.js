const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  department: {
    type: String,
    required: [true, 'Please add a department'],
  },
  designation: {
    type: String,
    required: [true, 'Please add a designation'],
  },
  menteeList: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Faculty', facultySchema);
