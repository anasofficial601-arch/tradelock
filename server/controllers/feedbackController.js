const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { Resend } = require('resend');
let resend;
try {
    if (process.env.RESEND_API_KEY) {
        resend = new Resend(process.env.RESEND_API_KEY);
    } else {
        console.warn("⚠️ RESEND_API_KEY is missing in .env. Email notifications skipped.");
    }
} catch (err) {
    console.warn("Error initializing Resend:", err.message);
}

// @desc    Submit feedback and send admin notification
// @route   POST /api/feedback
// @access  Private
const createFeedback = async (req, res) => {
    try {
        const { type, message } = req.body;

        if (!type || !message) {
            return res.status(400).json({ message: 'Please provide type and message' });
        }

        // Robust User Lookup (Matching tradeController logic)
        const uid = req.user.uid || req.user.id || req.user.user_id;
        const email = req.user.email;
        
        let user;
        if (uid) user = await User.findOne({ firebaseUid: uid });
        if (!user && email) user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 1. Save Feedback to MongoDB
        const feedback = new Feedback({
            user: user._id,
            userEmail: user.email,
            type,
            message
        });

        const savedFeedback = await feedback.save();

        // 2. Send Admin Notification Email (Async - don't block response)
        if (resend) {
            try {
                const data = await resend.emails.send({
                    from: 'Tradelock Support <support@tradelockos.com>',
                    to: 'graphicgarb69@gmail.com', // Your verified address
                    subject: `New Feedback: ${type}`,
                    html: `
                        <p><strong>From:</strong> ${user.email}</p>
                        <p><strong>Message:</strong></p>
                        <p>${message}</p>
                    `
                });
                console.log('📧 Resend Success:', data);
            } catch (emailError) {
                console.error('❌ Resend API Error:', emailError.response ? emailError.response.data : emailError.message);
            }
        }

        res.status(201).json(savedFeedback);
    } catch (error) {
        console.error('Error saving feedback:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createFeedback
};
