const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String, // e.g., 'application_update', 'report_feedback', 'new_internship'
    required: true,
  },
  read: {
    type: Boolean,
    default: false,
  },
  link: {
    type: String, // URL to navigate when clicked
  }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
