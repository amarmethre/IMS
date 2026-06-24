const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  companyName: {
    type: String,
    required: [true, 'Please add a company name'],
  },
  logo: {
    type: String, // URL
  },
  industry: {
    type: String,
    required: [true, 'Please add industry type'],
  },
  website: {
    type: String,
  },
  location: {
    type: String,
    required: [true, 'Please add location'],
  },
  verified: {
    type: Boolean,
    default: false,
  }
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
