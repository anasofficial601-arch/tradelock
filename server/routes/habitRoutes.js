const express = require('express');
const router = express.Router();
const { getHabits, createHabit, toggleHabit, deleteHabit } = require('../controllers/habitController');
const { protect } = require('../middleware/authMiddleware');

// Protect all routes
router.use(protect);

router.get('/', getHabits);
router.post('/', createHabit);
router.put('/:id', toggleHabit);
router.delete('/:id', deleteHabit);

module.exports = router;
