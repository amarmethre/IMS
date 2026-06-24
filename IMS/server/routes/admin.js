const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Company = require('../models/Company');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/authMiddleware');

// GET /api/admin/stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [users, internships, applications, companies] = await Promise.all([
      User.countDocuments(),
      Internship.countDocuments(),
      Application.countDocuments(),
      Company.countDocuments({ verified: true }),
    ]);
    const accepted = await Application.countDocuments({ status: 'accepted' });
    const acceptanceRate = applications > 0 ? ((accepted / applications) * 100).toFixed(1) : 0;
    res.json({ success: true, data: { users, internships, applications, companies, acceptanceRate } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/users
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/admin/users/:id/status
router.patch('/users/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { isVerified } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isVerified }, { new: true }).select('-password');
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/companies/pending
router.get('/companies/pending', protect, authorize('admin'), async (req, res) => {
  try {
    const companies = await Company.find({ verified: false }).populate('userId', 'name email createdAt');
    res.json({ success: true, data: companies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/admin/companies/:id/verify
router.patch('/companies/:id/verify', protect, authorize('admin'), async (req, res) => {
  try {
    const { verified } = req.body;
    const company = await Company.findByIdAndUpdate(req.params.id, { verified }, { new: true });
    res.json({ success: true, data: company });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
