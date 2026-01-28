const Trade = require('../models/Trade');
const JournalEntry = require('../models/JournalEntry');
const User = require('../models/User');

// @desc    Get all trades for logged in user
// @route   GET /api/trades
// @access  Private
const getTrades = async (req, res) => {
    try {
        const trades = await Trade.find({ user: req.user.uid }).sort({ date: -1 });
        res.status(200).json(trades);
    } catch (error) {
        console.error("Error in getTrades:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a new trade
// @route   POST /api/trades
// @access  Private
const addTrade = async (req, res) => {
    // 1. Log what we received (for debugging)
    console.log("Received Body:", req.body);

    const { symbol, type, entry, exit, qty, strategy, fees, notes, screenshot } = req.body;

    try {
        // 2. Parse numbers safely
        const numEntry = Number(entry);
        const numExit = Number(exit);
        const numQty = Number(qty);
        const numFees = Number(fees) || 0;

        // 3. Calculate P&L
        let rawPnl = (numExit - numEntry) * numQty;
        if (type === 'SHORT') {
            rawPnl = (numEntry - numExit) * numQty; // Inverse for shorts
        }

        const netPnl = rawPnl - numFees;

        // 3.5 Check for Discipline Breach
        // Trade Date/Time (created now defaults to now, but let's be explicit if we supported custom dates in single add, 
        // currently single add defaults to Date.now() in model if not passed, but let's see. 
        // Single add usually implies "Just executed", so utilize current time.
        const tradeTime = new Date();
        const dateStr = tradeTime.toISOString().split('T')[0]; // YYYY-MM-DD

        // Find Journal Entry for today
        const journalEntry = await JournalEntry.findOne({ user: req.user.uid, date: dateStr });

        let isDisciplineBreach = false;

        // NEW LOGIC: Only check for breach if the trade is happening TODAY.
        // Historical/Past trades are innocent.
        const todayStr = new Date().toISOString().split('T')[0];
        const isToday = dateStr === todayStr;

        if (isToday) {
            if (!journalEntry) {
                // No entry at all? Breach.
                isDisciplineBreach = true;
            } else if (!journalEntry.unlockedAt) {
                // Entry exists but never unlocked? Breach.
                isDisciplineBreach = true;
            } else {
                // Entry exists and is unlocked. Check timestamps.
                if (tradeTime < journalEntry.unlockedAt) {
                    isDisciplineBreach = true;
                }
            }
        }

        // 4. Create the Trade
        const trade = await Trade.create({
            user: req.user.uid,
            symbol: symbol.toUpperCase(),
            type,
            entry: numEntry,
            exit: numExit,
            qty: numQty,
            pnl: rawPnl,
            netPnl: netPnl, // <--- IMPORTANT
            strategy: strategy || 'General',
            fees: numFees,
            fees: numFees,
            notes,
            screenshot,
            isDisciplineBreach
        });

        // --- GAMIFICATION: DISCIPLINE SCORE ---
        const user = await User.findOne({ uid: req.user.uid });
        if (user) {
            if (isDisciplineBreach) {
                user.totalBreaches = (user.totalBreaches || 0) + 1;
                // Penalty: -5
                user.disciplineScore = Math.max(0, (user.disciplineScore || 100) - 5);
            } else {
                // Reward: +1
                user.disciplineScore = Math.min(100, (user.disciplineScore || 100) + 1);
            }
            await user.save();
        }
        // -------------------------------------

        res.status(201).json(trade);

    } catch (error) {
        console.error("Error creating trade:", error);
        res.status(400).json({ message: error.message });
    }
};

// @desc    Add multiple trades (Bulk Import)
// @route   POST /api/trades/bulk
// @access  Private
const addTradesBulk = async (req, res) => {
    try {
        const trades = req.body; // Expecting an array of trade objects
        if (!Array.isArray(trades) || trades.length === 0) {
            return res.status(400).json({ message: 'No trades provided' });
        }

        // 0. Fetch User from DB to get real Plan status
        const userDoc = await User.findOne({ firebaseUid: req.user.uid });
        if (!userDoc) {
            console.warn("User profile not found for limits check, defaulting to free");
            // Defaulting to free is safer
        }
        const userPlan = userDoc ? userDoc.plan : 'free';

        // 1. Get the current count for THIS MONTH
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const currentTradeCount = await Trade.countDocuments({
            user: req.user.uid,
            date: { $gte: startOfMonth }
        });

        // 2. Map Logic
        // Strategy: Get unique dates -> Fetch Journal Entries -> Create map [date] -> Entry
        const uniqueDates = [...new Set(trades.map(t => new Date(t.date || new Date()).toISOString().split('T')[0]))];
        const journalEntries = await JournalEntry.find({
            user: req.user.uid,
            date: { $in: uniqueDates }
        });

        const journalMap = {};
        journalEntries.forEach(je => {
            journalMap[je.date] = je;
        });

        const preparedTrades = trades.map(trade => {
            const { symbol, type, entry, exit, qty, strategy, fees, notes, date, screenshot } = trade;

            // Parse numbers safely
            const numEntry = parseFloat(entry) || 0;
            const numExit = parseFloat(exit) || 0;
            const numQty = parseFloat(qty) || 0;
            const numFees = parseFloat(fees) || 0;

            // Calculate P&L
            let rawPnl = (numExit - numEntry) * numQty;
            if (type === 'SHORT') {
                rawPnl = (numEntry - numExit) * numQty;
            }
            const netPnl = rawPnl - numFees;

            // Breach Check
            const tradeDateObj = date ? new Date(date) : new Date();
            const dateStr = tradeDateObj.toISOString().split('T')[0];
            const journalEntry = journalMap[dateStr];

            let isDisciplineBreach = false;

            // NEW LOGIC: Exempt Past Trades
            const todayStr = new Date().toISOString().split('T')[0];
            // Compare date strings (YYYY-MM-DD)
            const isToday = dateStr === todayStr;

            if (isToday) {
                if (!journalEntry) {
                    isDisciplineBreach = true;
                } else if (!journalEntry.unlockedAt) {
                    isDisciplineBreach = true;
                } else if (tradeDateObj < journalEntry.unlockedAt) {
                    isDisciplineBreach = true;
                }
            }

            return {
                user: req.user.uid,
                symbol: symbol ? symbol.toUpperCase() : 'UNKNOWN',
                type: type || 'LONG',
                entry: numEntry,
                exit: numExit,
                qty: numQty,
                pnl: rawPnl,
                netPnl: netPnl,
                strategy: strategy || 'General',
                fees: numFees,
                notes,
                screenshot,
                date: tradeDateObj,
                isDisciplineBreach
            };
        });


        // 3. Strict Limit Enforcement on Prepared Data
        let tradesToSave = [...preparedTrades];
        let warningMessage = null;

        if (userPlan !== 'pro') { // Default to strict if not strictly 'pro'
            const LIMIT = 50;
            const remainingSlots = LIMIT - currentTradeCount;

            // Case A: User is already full
            if (remainingSlots <= 0) {
                return res.status(403).json({ message: 'Free Plan limit (50) reached. Upgrade to Pro.' });
            }

            // Case B: CSV is larger than remaining slots
            if (tradesToSave.length > remainingSlots) {
                // CRITICAL: Slice the array!
                tradesToSave = tradesToSave.slice(0, remainingSlots);
                warningMessage = `Imported ${remainingSlots} trades. The rest were skipped due to the 50-trade limit.`;
            }
        }

        const createdTrades = await Trade.insertMany(tradesToSave);
        res.status(201).json({
            trades: createdTrades,
            message: 'Import successful',
            count: createdTrades.length,
            warning: warningMessage
        });

    } catch (error) {
        console.error("Bulk Import Error:", error);
        res.status(500).json({ message: error.message || 'Error importing trades' });
    }
};



// @desc    Delete a trade
// @route   DELETE /api/trades/:id
// @access  Private
const deleteTrade = async (req, res) => {
    try {
        const trade = await Trade.findById(req.params.id);

        if (!trade) {
            return res.status(404).json({ message: 'Trade not found' });
        }

        // Check for user ownership
        if (trade.user !== req.user.uid) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await trade.deleteOne();

        res.status(200).json({ id: req.params.id, message: 'Trade deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update a trade
// @route   PUT /api/trades/:id
// @access  Private
const updateTrade = async (req, res) => {
    try {
        const trade = await Trade.findById(req.params.id);

        if (!trade) {
            return res.status(404).json({ message: 'Trade not found' });
        }

        // Check for user ownership
        if (trade.user !== req.user.uid) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        // Extract fields to update
        const { symbol, type, entry, exit, qty, strategy, fees, notes, screenshot } = req.body;

        // Recalculate P&L if relevant fields change
        // We always recalculate to be safe since we have the data
        let pnl = 0;
        const entryVal = parseFloat(entry);
        const exitVal = parseFloat(exit);
        const qtyVal = parseFloat(qty);
        const feesVal = parseFloat(fees) || 0;

        if (type === 'LONG') {
            pnl = (exitVal - entryVal) * qtyVal;
        } else {
            pnl = (entryVal - exitVal) * qtyVal;
        }

        const netPnl = pnl - feesVal;

        // Update fields
        trade.symbol = symbol || trade.symbol;
        trade.type = type || trade.type;
        trade.entry = entryVal;
        trade.exit = exitVal;
        trade.qty = qtyVal;
        trade.strategy = strategy || trade.strategy;
        trade.fees = feesVal;
        trade.pnl = pnl;
        trade.netPnl = netPnl;
        trade.notes = notes || trade.notes;
        trade.screenshot = screenshot || trade.screenshot;

        const updatedTrade = await trade.save();
        res.status(200).json(updatedTrade);

    } catch (error) {
        console.error("Update Trade Error:", error);
        res.status(400).json({ message: error.message });
    }
};

const resetAccount = async (req, res) => {
    try {
        await Trade.deleteMany({ user: req.user.uid });
        res.status(200).json({ message: 'Account data reset successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTrades,
    addTrade,
    addTradesBulk,
    updateTrade,
    deleteTrade,
    resetAccount
};
