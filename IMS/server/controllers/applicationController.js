const Application = require('../models/Application');
const Student = require('../models/Student');
const Internship = require('../models/Internship');
const Faculty = require('../models/Faculty');
const Notification = require('../models/Notification');

// @desc    Submit an application
// @route   POST /api/applications
// @access  Private (Student)
const applyForInternship = async (req, res) => {
  try {
    const { internshipId, coverLetter, resumeUrl } = req.body;
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const internship = await Internship.findById(internshipId);
    if (!internship || internship.status === 'closed')
      return res.status(400).json({ success: false, message: 'Internship not available' });

    const existing = await Application.findOne({ student: student._id, internship: internshipId });
    if (existing) return res.status(400).json({ success: false, message: 'Already applied' });

    const application = await Application.create({
      student: student._id,
      internship: internshipId,
      coverLetter,
      resumeUrl: resumeUrl || student.resume,
    });

    // Add to student's applied list
    student.appliedInternships.push(internshipId);
    await student.save();

    // Notify assigned faculty
    if (student.assignedFaculty) {
      const faculty = await Faculty.findById(student.assignedFaculty);
      if (faculty) {
        const notif = await Notification.create({
          recipient: faculty.userId,
          message: `${req.user.name} has applied for "${internship.title}". Review needed.`,
          type: 'application_pending',
          link: `/faculty/applications/${application._id}`,
        });
        req.io.to(`user_${faculty.userId}`).emit('notification:new', notif);
      }
    }

    res.status(201).json({ success: true, data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student's own applications
// @route   GET /api/applications/mine
// @access  Private (Student)
const getMyApplications = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const applications = await Application.find({ student: student._id })
      .populate({ path: 'internship', populate: { path: 'company', select: 'companyName logo' } })
      .sort({ createdAt: -1 });

    res.json({ success: true, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get applications for a specific internship
// @route   GET /api/applications/internship/:id
// @access  Private (Company)
const getApplicationsForInternship = async (req, res) => {
  try {
    const applications = await Application.find({ internship: req.params.id })
      .populate({ path: 'student', populate: { path: 'userId', select: 'name email avatar' } })
      .sort({ createdAt: -1 });

    res.json({ success: true, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update application status (company shortlist/accept/reject, faculty approve)
// @route   PATCH /api/applications/:id/status
// @access  Private (Company/Faculty/Admin)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status, comment } = req.body;
    const application = await Application.findById(req.params.id)
      .populate({ path: 'student', populate: { path: 'userId', select: 'name email' } })
      .populate('internship');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    if (req.user.role === 'faculty') {
      application.facultyApproval.status = status; // 'approved' | 'rejected'
      application.facultyApproval.comment = comment;
      application.facultyApproval.approvedBy = (await Faculty.findOne({ userId: req.user._id }))._id;
      application.facultyApproval.approvedAt = Date.now();
    } else {
      application.status = status;
      application.companyFeedback = comment;
    }

    await application.save();

    // Notify the student
    const notif = await Notification.create({
      recipient: application.student.userId._id,
      message: `Your application for "${application.internship.title}" has been updated to: ${status}.`,
      type: 'application_update',
      link: `/student/applications`,
    });
    req.io.to(`user_${application.student.userId._id}`).emit('notification:new', notif);
    req.io.to(`user_${application.student.userId._id}`).emit('application:statusChanged', { applicationId: application._id, status });

    res.json({ success: true, data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { applyForInternship, getMyApplications, getApplicationsForInternship, updateApplicationStatus };
