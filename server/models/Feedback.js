const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    userEmail: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['Bug 🐛', 'Feature Request 🚀', 'General 💬'],
        required: true
    },
    message: {
        type: String,
        required: true
    },
    status: {
        type: String,
        default: 'New'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Feedback', feedbackSchema);
