const mongoose = require('mongoose');

const journalEntrySchema = new mongoose.Schema({
    user: {
        type: String, // Firebase UID
        required: true,
        index: true
    },
    date: {
        type: String, // Format: YYYY-MM-DD
        required: true,
        index: true
    },
    morningPlan: {
        type: String,
        default: ''
    },
    eveningReview: {
        type: String,
        default: ''
    },
    dailyGrade: {
        type: String,
        enum: ['A', 'B', 'C', 'F'],
        default: null
    },
    mood: {
        type: String,
        enum: ['Focused', 'Anxious', 'Tired', 'Confident', 'Frustrated'],
        default: null
    },
    checklist: [{
        id: { type: String, required: true },
        label: { type: String, required: true },
        isChecked: { type: Boolean, default: false }
    }],
    unlockedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Ensure a user has only one entry per date
journalEntrySchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('JournalEntry', journalEntrySchema);
