const Internship = require('../models/Internship');
const Company = require('../models/Company');
const Notification = require('../models/Notification');

// @desc    Get all internships (public, with filters)
// @route   GET /api/internships
// @access  Public
const getInternships = async (req, res) => {
  try {
    const { domain, stipend, duration, location, search, page = 1, limit = 10 } = req.query;
    const query = { status: 'open' };

    if (domain) query.skills = { $in: [domain] };
    if (duration) query.duration = duration;
    if (stipend) query.stipend = { $gte: Number(stipend) };
    if (search) query.title = { $regex: search, $options: 'i' };

    const internships = await Internship.find(query)
      .populate({ path: 'company', select: 'companyName logo location industry' })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Internship.countDocuments(query);

    res.json({
      success: true,
      count: internships.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: internships,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create internship
// @route   POST /api/internships
// @access  Private (Company)
const createInternship = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) return res.status(404).json({ success: false, message: 'Company profile not found' });
    if (!company.verified) return res.status(403).json({ success: false, message: 'Company not verified by admin' });

    const internship = await Internship.create({ ...req.body, company: company._id });

    // Emit new internship event
    req.io.emit('internship:new', { internship });

    res.status(201).json({ success: true, data: internship });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single internship
// @route   GET /api/internships/:id
// @access  Public
const getInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate({ path: 'company', select: 'companyName logo location industry website' });

    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    res.json({ success: true, data: internship });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update internship
// @route   PUT /api/internships/:id
// @access  Private (Company)
const updateInternship = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    let internship = await Internship.findById(req.params.id);

    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });
    if (internship.company.toString() !== company._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized to update this internship' });

    internship = await Internship.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    res.json({ success: true, data: internship });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete internship
// @route   DELETE /api/internships/:id
// @access  Private (Company/Admin)
const deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    if (req.user.role === 'company') {
      const company = await Company.findOne({ userId: req.user._id });
      if (internship.company.toString() !== company._id.toString())
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await internship.deleteOne();
    res.json({ success: true, message: 'Internship removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getInternships, createInternship, getInternship, updateInternship, deleteInternship };
