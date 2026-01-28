const express = require('express');
const router = express.Router();
const { getEntries, updateEntry, getJournalStatus } = require('../controllers/journalController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getEntries);
router.get('/status', getJournalStatus);
router.post('/', updateEntry);

module.exports = router;
