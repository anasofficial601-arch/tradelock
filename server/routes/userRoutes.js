const express = require('express');
const router = express.Router();
const { updateUserProfile, getUserProfile, completeTutorial, redeemBetaCode } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.put('/me', protect, updateUserProfile);
router.get('/me', protect, getUserProfile);
router.post('/complete-tutorial', protect, completeTutorial);
router.post('/redeem-beta', protect, redeemBetaCode);

module.exports = router;
