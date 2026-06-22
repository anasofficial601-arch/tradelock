const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { createFeedback } = require('../controllers/feedbackController');

// @desc    Submit feedback
// @route   POST /api/feedback
// @access  Private
router.post('/', protect, createFeedback);

module.exports = router;
