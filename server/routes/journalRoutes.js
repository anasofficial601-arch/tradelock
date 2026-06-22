const express = require('express');
const router = express.Router();
const { getEntries, updateJournalEntry, getJournalStatus } = require('../controllers/journalController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', protect, getEntries);
router.get('/status', protect, getJournalStatus);
router.post('/', protect, updateJournalEntry);

module.exports = router;
