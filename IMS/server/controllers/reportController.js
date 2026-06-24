const WeeklyReport = require('../models/WeeklyReport');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Notification = require('../models/Notification');

// @desc    Submit weekly report
// @route   POST /api/reports
// @access  Private (Student)
const submitReport = async (req, res) => {
  try {
    const { internshipId, week, content } = req.body;
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const existing = await WeeklyReport.findOne({ student: student._id, internship: internshipId, week });
    if (existing) return res.status(400).json({ success: false, message: `Report for week ${week} already submitted` });

    const report = await WeeklyReport.create({ student: student._id, internship: internshipId, week, content });

    // Notify assigned faculty
    if (student.assignedFaculty) {
      const faculty = await Faculty.findById(student.assignedFaculty);
      if (faculty) {
        const notif = await Notification.create({
          recipient: faculty.userId,
          message: `${req.user.name} submitted Week ${week} report.`,
          type: 'report_submitted',
          link: `/faculty/reports/${report._id}`,
        });
        req.io.to(`user_${faculty.userId}`).emit('notification:new', notif);
      }
    }

    res.status(201).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get reports for a student
// @route   GET /api/reports/student/:id
// @access  Private (Faculty/Admin)
const getStudentReports = async (req, res) => {
  try {
    const reports = await WeeklyReport.find({ student: req.params.id })
      .populate('internship', 'title')
      .sort({ week: 1 });

    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my own reports
// @route   GET /api/reports/mine
// @access  Private (Student)
const getMyReports = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const reports = await WeeklyReport.find({ student: student._id })
      .populate('internship', 'title')
      .sort({ week: 1 });

    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add faculty feedback to a report
// @route   PATCH /api/reports/:id/feedback
// @access  Private (Faculty)
const addFeedback = async (req, res) => {
  try {
    const { feedback, approved } = req.body;
    const report = await WeeklyReport.findById(req.params.id)
      .populate({ path: 'student', populate: { path: 'userId', select: 'name' } });

    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.facultyFeedback = feedback;
    report.facultyApproved = approved !== undefined ? approved : report.facultyApproved;
    await report.save();

    // Notify student
    const notif = await Notification.create({
      recipient: report.student.userId._id,
      message: `Faculty reviewed your Week ${report.week} report.`,
      type: 'report_feedback',
      link: `/student/reports`,
    });
    req.io.to(`user_${report.student.userId._id}`).emit('notification:new', notif);
    req.io.to(`user_${report.student.userId._id}`).emit('report:feedbackAdded', { reportId: report._id });

    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { submitReport, getStudentReports, getMyReports, addFeedback };
