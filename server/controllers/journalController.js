const JournalEntry = require('../models/JournalEntry');
const User = require('../models/User');

// @desc    Get all journal entries for a user
// @route   GET /api/journal
// @access  Private
const getEntries = async (req, res) => {
    try {
        const { date } = req.query;
        let entries;

        if (date) {
            // Find one specific entry
            const entry = await JournalEntry.findOne({ user: req.user.uid, date });
            // If no entry found, return null instead of 404 so frontend can handle "new day" state
            return res.status(200).json(entry || null);
        } else {
            // Get all entries
            entries = await JournalEntry.find({ user: req.user.uid }).sort({ date: -1 });
            res.status(200).json(entries);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create or Update a journal entry
// @route   POST /api/journal
// @access  Private
const updateEntry = async (req, res) => {
    try {
        console.log('Incoming Payload:', req.body);
        const { date, morningPlan, eveningReview, dailyGrade, mood, checklist } = req.body;

        if (!date) {
            return res.status(400).json({ message: 'Date is required' });
        }

        // Check if we should unlock
        let updateData = {
            user: req.user.uid,
            date,
            morningPlan,
            eveningReview,
            dailyGrade,
            mood,
            checklist
        };

        // If checklist is valid and not yet unlocked, check if we should set unlockedAt
        // We need to fetch the existing entry first if we want to be safe about not overwriting an existing unlockedAt
        // BUT findOneAndUpdate with upsert makes it tricky to reference "existing".
        // Let's do it in two steps or use a smarter update query. 

        // Simpler approach:
        // if checklist has checked items, and we don't know if it was ALREADY unlocked,
        // we can use $setOnInsert or $cond, but we want to set it NOW if it wasn't set before.

        // Let's fetch first to see current state
        let existingEntry = await JournalEntry.findOne({ user: req.user.uid, date });

        const hasCheckedItem = checklist && checklist.some(item => item.isChecked);

        if (hasCheckedItem) {
            if (!existingEntry || !existingEntry.unlockedAt) {
                // First time unlocking!
                updateData.unlockedAt = new Date();

                // --- GAMIFACTION: STREAK LOGIC ---
                // Fetch user to update streak
                const user = await User.findOne({ uid: req.user.uid });
                if (user) {
                    const today = new Date(); // now

                    // Normalize dates to midnight for comparison
                    const todayMid = new Date(today);
                    todayMid.setHours(0, 0, 0, 0);

                    // Check lastCheckIn
                    let lastCheckInMid = null;
                    if (user.lastCheckIn) {
                        lastCheckInMid = new Date(user.lastCheckIn);
                        lastCheckInMid.setHours(0, 0, 0, 0);
                    }

                    if (!lastCheckInMid) {
                        // First ever check-in
                        user.currentStreak = 1;
                        user.lastCheckIn = today;
                    } else {
                        const diffTime = Math.abs(todayMid - lastCheckInMid);
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                        if (diffDays === 1) {
                            // Consecutive day!
                            user.currentStreak = (user.currentStreak || 0) + 1;
                            user.lastCheckIn = today;
                        } else if (diffDays > 1) {
                            // Missed a day (or more), reset
                            user.currentStreak = 1;
                            user.lastCheckIn = today;
                        }
                        // If diffDays === 0, already checked in today, do nothing.
                    }
                    await user.save();
                }
                // ---------------------------------
            } else {
                // Preserve existing unlockedAt
                updateData.unlockedAt = existingEntry.unlockedAt;
            }
        } else {
            // If they uncheck everything, do we re-lock?
            // Usually NO. Once unlocked, stay unlocked for the day (to preserve trade validity).
            // So preserve existing if present.
            if (existingEntry) {
                updateData.unlockedAt = existingEntry.unlockedAt;
            }
        }

        const entry = await JournalEntry.findOneAndUpdate(
            { user: req.user.uid, date },
            updateData,
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );

        res.status(200).json(entry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Check if journal day is "unlocked" (entry exists + checklist items checked)
// @route   GET /api/journal/status
// @access  Private
const getJournalStatus = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) {
            return res.status(400).json({ message: 'Date is required' });
        }

        const entry = await JournalEntry.findOne({ user: req.user.uid, date });

        // Unlocked condition: Entry exists AND checklist has at least one checked item
        // You can make this stricter (e.g., ALL items must be checked) if desired.
        // For now, per requirements: "checklist has at least one item checked" 
        // OR we can enforce all. Let's stick to "at least one" as a basic proof of engagement, 
        // or check if specific critical items are checked. 
        // Requirement says: "at least one item checked (or a specific 'Risk Accepted' flag)".

        let isUnlocked = false;

        if (entry && entry.checklist && entry.checklist.length > 0) {
            // STRICT MODE: ALL items must be checked
            const allChecked = entry.checklist.every(item => item.isChecked);
            if (allChecked) {
                isUnlocked = true;
            }
        }

        res.status(200).json({ isUnlocked });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getEntries,
    updateEntry,
    getJournalStatus
};
