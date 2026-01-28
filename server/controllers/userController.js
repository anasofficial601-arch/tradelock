const User = require('../models/User');

// @desc    Update user profile (Currency)
// @route   PUT /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const { email, uid, phone_number } = req.user;

        let user;
        if (uid) user = await User.findOne({ firebaseUid: uid });
        if (!user && email) user = await User.findOne({ email });
        if (!user && phone_number) user = await User.findOne({ phoneNumber: phone_number });

        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                phoneNumber: user.phoneNumber,
                currency: user.currency,
                maxDailyLoss: user.maxDailyLoss,
                plan: user.plan || 'free',
                hasCompletedTutorial: user.hasCompletedTutorial
            });
            console.log("Fetched Profile:", { id: user._id, email: user.email });
        } else {
            res.status(404).json({ message: 'User not found in DB' });
        }
    } catch (error) {
        console.error("Get Profile Error:", error);
        res.status(500).json({ message: 'Error fetching profile' });
    }
};

const updateUserProfile = async (req, res) => {
    try {
        const { email, uid, phone_number, name } = req.user;

        // Robust Lookup: UID -> Email -> Phone
        let user;
        if (uid) user = await User.findOne({ firebaseUid: uid });
        if (!user && email) user = await User.findOne({ email });
        if (!user && phone_number) user = await User.findOne({ phoneNumber: phone_number });

        if (!user) {
            // Create new user (Upsert)
            // Determine a fallback name
            let displayName = name;
            if (!displayName) {
                if (email) displayName = email.split('@')[0];
                else if (phone_number) displayName = `Trader ${phone_number.slice(-4)}`;
                else displayName = 'Trader';
            }

            user = await User.create({
                email: email || undefined,
                phoneNumber: phone_number || undefined,
                firebaseUid: uid,
                name: displayName,
                currency: req.body.currency || 'USD'
            });
            console.log("Created New User:", user._id);
        } else {
            // Update missing fields if they became available (link accounts)
            if (!user.firebaseUid && uid) user.firebaseUid = uid;
            if (!user.email && email) user.email = email;
            if (!user.phoneNumber && phone_number) user.phoneNumber = phone_number;
        }

        if (user) {
            // ONLY set currency if it's missing (don't overwrite existing preference with auto-detect)
            if (!user.currency && req.body.currency) {
                user.currency = req.body.currency;
            }

            if (req.body.maxDailyLoss !== undefined) {
                console.log("Saving maxDailyLoss:", req.body.maxDailyLoss);
                user.maxDailyLoss = req.body.maxDailyLoss;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phoneNumber: updatedUser.phoneNumber,
                currency: updatedUser.currency,
                maxDailyLoss: updatedUser.maxDailyLoss,
                plan: updatedUser.plan || 'free',
                hasCompletedTutorial: updatedUser.hasCompletedTutorial
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ message: 'Error updating profile' });
    }
};

// @desc    Mark tutorial as completed
// @route   POST /api/users/complete-tutorial
// @access  Private
const completeTutorial = async (req, res) => {
    try {
        const { email, uid, phone_number } = req.user;

        let user;
        if (uid) user = await User.findOne({ firebaseUid: uid });
        if (!user && email) user = await User.findOne({ email });
        if (!user && phone_number) user = await User.findOne({ phoneNumber: phone_number });

        if (user) {
            user.hasCompletedTutorial = true;
            // Also ensure UID is linked if we found them by other means
            if (!user.firebaseUid && uid) user.firebaseUid = uid;

            await user.save();
            res.json({ message: 'Tutorial marked as completed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error("Tutorial Update Error:", error);
        res.status(500).json({ message: 'Error updating tutorial status' });
    }
};

module.exports = {
    getUserProfile,
    updateUserProfile,
    completeTutorial
};
