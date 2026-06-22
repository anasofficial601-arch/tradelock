const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        unique: true,
        sparse: true // Allows multiple null values
    },
    phoneNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    firebaseUid: {
        type: String,
        unique: true,
        sparse: true
    },
    password: {
        type: String,
        required: false
    },
    currency: {
        type: String,
        default: 'USD',
        enum: ['USD', 'INR', 'EUR', 'GBP']
    },
    timezone: {
        type: String,
        default: 'UTC'
    },
    maxDailyLoss: {
        type: Number,
        default: 0
    },
    // Gamification Fields
    currentStreak: {
        type: Number,
        default: 0
    },
    lastCheckIn: {
        type: Date
    },
    disciplineScore: {
        type: Number,
        default: 100
    },
    totalBreaches: {
        type: Number,
        default: 0
    },
    plan: {
        type: String,
        enum: ['free', 'pro'],
        default: 'free'
    },
    stripeCustomerId: {
        type: String
    },
    hasCompletedTutorial: {
        type: Boolean,
        default: false
    },
    protocolTemplate: [{
        label: { type: String }
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
