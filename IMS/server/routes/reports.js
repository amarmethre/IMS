const express = require('express');
const router = express.Router();
const { submitReport, getStudentReports, getMyReports, addFeedback } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('student'), submitReport);
router.get('/mine', protect, authorize('student'), getMyReports);
router.get('/student/:id', protect, authorize('faculty', 'admin'), getStudentReports);
router.patch('/:id/feedback', protect, authorize('faculty'), addFeedback);

module.exports = router;
