const express = require('express');
const router = express.Router();
const Waitlist = require('../models/Waitlist');

// POST /api/waitlist/join
router.post('/join', async (req, res) => {
    const { email, userId } = req.body;

    if (!email) {
        return res.status(400).json({ message: 'Email is required' });
    }

    try {
        // Check if email already exists
        const existingEntry = await Waitlist.findOne({ email });
        if (existingEntry) {
            return res.status(400).json({ message: 'Email already on the waitlist' });
        }

        // Create new entry
        const newEntry = new Waitlist({
            email,
            userId: userId || undefined
        });

        await newEntry.save();

        res.status(200).json({ message: 'Added to waitlist', entry: newEntry });
    } catch (error) {
        console.error('Waitlist Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
