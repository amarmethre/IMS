const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getMentees,
  getMenteesApplications,
  getMenteesReports,
} = require('../controllers/facultyController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('faculty'));

router.get('/stats', getDashboardStats);
router.get('/mentees', getMentees);
router.get('/applications', getMenteesApplications);
router.get('/reports', getMenteesReports);

module.exports = router;
