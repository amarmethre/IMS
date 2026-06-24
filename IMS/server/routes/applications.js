const express = require('express');
const router = express.Router();
const { applyForInternship, getMyApplications, getApplicationsForInternship, updateApplicationStatus } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('student'), applyForInternship);
router.get('/mine', protect, authorize('student'), getMyApplications);
router.get('/internship/:id', protect, authorize('company', 'admin'), getApplicationsForInternship);
router.patch('/:id/status', protect, authorize('company', 'faculty', 'admin'), updateApplicationStatus);

module.exports = router;
