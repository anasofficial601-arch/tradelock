const express = require('express');
const router = express.Router();
const { updateUserProfile, getUserProfile, completeTutorial } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.put('/profile', protect, updateUserProfile);
router.get('/profile', protect, getUserProfile);
router.post('/complete-tutorial', protect, completeTutorial);

module.exports = router;
