const express = require('express');
const router = express.Router();
const { getCompanyProfile } = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('company'));

router.get('/profile', getCompanyProfile);

module.exports = router;
