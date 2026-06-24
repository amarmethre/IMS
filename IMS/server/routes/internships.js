const express = require('express');
const router = express.Router();
const { getInternships, createInternship, getInternship, updateInternship, deleteInternship } = require('../controllers/internshipController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getInternships);
router.get('/:id', getInternship);
router.post('/', protect, authorize('company'), createInternship);
router.put('/:id', protect, authorize('company'), updateInternship);
router.delete('/:id', protect, authorize('company', 'admin'), deleteInternship);

module.exports = router;
