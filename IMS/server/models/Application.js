const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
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
  status: {
    type: String,
    enum: ['pending', 'shortlisted', 'accepted', 'rejected'],
    default: 'pending',
  },
  coverLetter: {
    type: String,
    required: true,
  },
  resumeUrl: {
    type: String,
    default: '',
  },
  facultyApproval: {
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    comment: String,
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
    },
    approvedAt: Date,
  },
  companyFeedback: {
    type: String,
  }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
