const mongoose = require('mongoose');

const habitSchema = mongoose.Schema({
    user: {
        type: String, // Firebase UID
        required: true,
        // ref: 'User' // No longer strictly referencing the local User model via ObjectId
    },
    name: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['Pre-Trade', 'Post-Trade']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    completed: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Habit', habitSchema);
