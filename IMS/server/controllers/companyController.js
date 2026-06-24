const Company = require('../models/Company');

// @desc    Get company profile for current user
// @route   GET /api/company/profile
// @access  Private (Company)
const getCompanyProfile = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) return res.status(404).json({ success: false, message: 'Company profile not found' });
    res.json({ success: true, data: company });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getCompanyProfile };
