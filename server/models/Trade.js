const mongoose = require('mongoose');

const tradeSchema = mongoose.Schema({
    user: {
        type: String, // Firebase UID
        required: true
    },
    symbol: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true
    }, // LONG or SHORT
    entry: {
        type: Number,
        required: true
    },
    exit: {
        type: Number,
        required: true
    },
    qty: {
        type: Number,
        required: true
    },
    pnl: {
        type: Number,
        required: true
    }, // Gross P&L
    netPnl: {
        type: Number,
        required: true
    }, // Net P&L (After fees)
    strategy: {
        type: String,
        default: 'General'
    },
    fees: {
        type: Number,
        default: 0
    },
    notes: {
        type: String
    },
    isDisciplineBreach: {
        type: Boolean,
        default: false
    },
    screenshot: {
        type: String
    },
    date: {
        type: Date,
        default: Date.now
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('Trade', tradeSchema);
