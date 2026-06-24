const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const Application = require('../models/Application');
const WeeklyReport = require('../models/WeeklyReport');

// @desc    Get dashboard stats for faculty
// @route   GET /api/faculty/stats
// @access  Private (Faculty)
const getDashboardStats = async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ userId: req.user._id });
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    }

    const menteeQuery = { $or: [{ assignedFaculty: faculty._id }, { _id: { $in: faculty.menteeList } }] };
    const menteesCount = await Student.countDocuments(menteeQuery);
    
    const mentees = await Student.find(menteeQuery).select('_id');
    const menteeIds = mentees.map(m => m._id);

    const pendingApprovalsCount = await Application.countDocuments({
      student: { $in: menteeIds },
      'facultyApproval.status': 'pending',
    });

    const pendingReportsCount = await WeeklyReport.countDocuments({
      student: { $in: menteeIds },
      facultyApproved: false,
    });

    res.json({
      success: true,
      data: {
        totalMentees: menteesCount,
        pendingApprovals: pendingApprovalsCount,
        reportsToReview: pendingReportsCount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all assigned mentees
// @route   GET /api/faculty/mentees
// @access  Private (Faculty)
const getMentees = async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ userId: req.user._id });
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    }

    // Find by assignedFaculty OR by being in this faculty's menteeList
    const mentees = await Student.find({
      $or: [
        { assignedFaculty: faculty._id },
        { _id: { $in: faculty.menteeList } }
      ]
    })
      .populate('userId', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: mentees });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// @desc    Get all applications submitted by mentees
// @route   GET /api/faculty/applications
// @access  Private (Faculty)
const getMenteesApplications = async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ userId: req.user._id });
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    }

    const mentees = await Student.find({ $or: [{ assignedFaculty: faculty._id }, { _id: { $in: faculty.menteeList } }] }).select('_id');
    const menteeIds = mentees.map(m => m._id);

    const applications = await Application.find({ student: { $in: menteeIds } })
      .populate({
        path: 'student',
        populate: { path: 'userId', select: 'name email' },
      })
      .populate({
        path: 'internship',
        populate: { path: 'company', select: 'companyName logo location' },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all weekly reports submitted by mentees
// @route   GET /api/faculty/reports
// @access  Private (Faculty)
const getMenteesReports = async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ userId: req.user._id });
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    }

    const mentees = await Student.find({ $or: [{ assignedFaculty: faculty._id }, { _id: { $in: faculty.menteeList } }] }).select('_id');
    const menteeIds = mentees.map(m => m._id);

    const reports = await WeeklyReport.find({ student: { $in: menteeIds } })
      .populate({
        path: 'student',
        populate: { path: 'userId', select: 'name email' },
      })
      .populate({
        path: 'internship',
        populate: { path: 'company', select: 'companyName' },
      })
      .sort({ createdAt: -1, week: -1 });

    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getMentees,
  getMenteesApplications,
  getMenteesReports,
};
