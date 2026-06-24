const mongoose = require('mongoose');

const weeklyReportSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  internship: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Internship',
    required: true,
  },
  week: {
    type: Number,
    required: true,
  },
  content: {
    type: String,
    required: true, // rich text string
  },
  facultyFeedback: {
    type: String,
  },
  facultyApproved: {
    type: Boolean,
    default: false,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  }
}, { timestamps: true });

module.exports = mongoose.model('WeeklyReport', weeklyReportSchema);
