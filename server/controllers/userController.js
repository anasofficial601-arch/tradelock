const User = require('../models/User');

// @desc    Update user profile (Currency)
// @route   PUT /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const { email, uid, phone_number, name } = req.user;

        let user;
        if (uid) user = await User.findOne({ firebaseUid: uid });
        if (!user && email) user = await User.findOne({ email });
        if (!user && phone_number) user = await User.findOne({ phoneNumber: phone_number });

        // GHOST USER FIX: If user exists in Firebase but not in DB, create them now.
        if (!user) {
            console.log("👻 Ghost User Detected! Re-creating profile for:", email || uid);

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
                currency: 'USD', // Default
                plan: 'free'
            });
        }

        if (user) {
            // Self-Repair: Link Firebase UID if missing
            if (!user.firebaseUid && uid) {
                user.firebaseUid = uid;
                await user.save();
            }

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                phoneNumber: user.phoneNumber,
                currency: user.currency,
                maxDailyLoss: user.maxDailyLoss,
                plan: user.plan || 'free',
                currentStreak: user.currentStreak || 0,
                disciplineScore: user.disciplineScore || 100,
                hasCompletedTutorial: user.hasCompletedTutorial,
                protocolTemplate: user.protocolTemplate || [],
                createdAt: user.createdAt
            });
            console.log("Fetched Profile:", { id: user._id, email: user.email });
        } else {
            // Should be unreachable now
            res.status(404).json({ message: 'User creation failed.' });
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
                name: displayName,
                currency: req.body.currency || 'USD',
                timezone: req.body.timezone || 'UTC'
            });
            console.log("Created New User:", user._id);
        } else {
            // Update missing fields if they became available (link accounts)
            if (!user.firebaseUid && uid) user.firebaseUid = uid;
            if (!user.email && email) user.email = email;
            if (!user.phoneNumber && phone_number) user.phoneNumber = phone_number;
        }

        if (user) {
            // Force update currency if provided (Auto-Detect Overwrite Enabled)
            if (req.body.currency) {
                console.log(`💱 Updating Currency: ${user.currency} -> ${req.body.currency}`);
                user.currency = req.body.currency;
            }

            if (req.body.maxDailyLoss !== undefined) {
                console.log("Saving maxDailyLoss:", req.body.maxDailyLoss);
                user.maxDailyLoss = req.body.maxDailyLoss;
            }

            // Always update timezone if provided (Travel logic)
            if (req.body.timezone) {
                user.timezone = req.body.timezone;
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
                currentStreak: updatedUser.currentStreak || 0,
                disciplineScore: updatedUser.disciplineScore || 100,
                hasCompletedTutorial: updatedUser.hasCompletedTutorial,
                protocolTemplate: updatedUser.protocolTemplate || [],
                createdAt: updatedUser.createdAt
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

// @desc    Redeem Beta Access Code
// @route   POST /api/users/redeem-beta
// @access  Private
const redeemBetaCode = async (req, res) => {
    try {
        const { betaCode } = req.body;
        const { email, uid, phone_number } = req.user;

        console.log('Incoming Code:', betaCode);
        console.log('Correct Code:', process.env.BETA_ACCESS_CODE);

        const correctCode = process.env.BETA_ACCESS_CODE;

        if (!betaCode || betaCode !== correctCode) {
            return res.status(400).json({ message: 'Invalid or expired beta code.' });
        }

        let user;
        if (uid) user = await User.findOne({ firebaseUid: uid });
        if (!user && email) user = await User.findOne({ email });
        if (!user && phone_number) user = await User.findOne({ phoneNumber: phone_number });

        if (user) {
            user.plan = 'pro';
            user.hasBetaAccess = true;

            // Ensure UID is linked if missing (self-repair)
            if (!user.firebaseUid && uid) user.firebaseUid = uid;

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phoneNumber: updatedUser.phoneNumber,
                currency: updatedUser.currency,
                maxDailyLoss: updatedUser.maxDailyLoss,
                plan: updatedUser.plan,
                currentStreak: updatedUser.currentStreak || 0,
                disciplineScore: updatedUser.disciplineScore || 100,
                hasBetaAccess: updatedUser.hasBetaAccess,
                hasCompletedTutorial: updatedUser.hasCompletedTutorial,
                protocolTemplate: updatedUser.protocolTemplate || [],
                createdAt: updatedUser.createdAt
            });
            console.log(`🚀 User upgraded to PRO via Beta Code: ${user.email || user.name}`);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error("Redeem Beta Code Error:", error);
        res.status(500).json({ message: 'Error redeeming code' });
    }
};

module.exports = {
    getUserProfile,
    updateUserProfile,
    completeTutorial,
    redeemBetaCode
};
