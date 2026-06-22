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
    const { symbol, type, entry, exit, qty, strategy, fees, notes, screenshot } = req.body;

    try {
        const numEntry = Number(entry);
        const numExit = Number(exit);
        const numQty = Number(qty);
        const numFees = Number(fees) || 0;

        let rawPnl = (numExit - numEntry) * numQty;
        if (type === 'SHORT') {
            rawPnl = (numEntry - numExit) * numQty;
        }

        const netPnl = rawPnl - numFees;
        const tradeTime = new Date();
        const dateStr = tradeTime.toISOString().split('T')[0];

        const journalEntry = await JournalEntry.findOne({ user: req.user.uid, date: dateStr });
        let isDisciplineBreach = false;

        const todayStr = new Date().toISOString().split('T')[0];
        const isToday = dateStr === todayStr;

        if (isToday) {
            if (!journalEntry) {
                isDisciplineBreach = true;
            } else if (!journalEntry.unlockedAt) {
                isDisciplineBreach = true;
            } else {
                if (tradeTime < journalEntry.unlockedAt) {
                    isDisciplineBreach = true;
                }
            }
        }

        const trade = await Trade.create({
            user: req.user.uid,
            symbol: symbol.toUpperCase(),
            type,
            entry: numEntry,
            exit: numExit,
            qty: numQty,
            pnl: rawPnl,
            netPnl,
            strategy: strategy || 'General',
            fees: numFees,
            notes,
            screenshot,
            isDisciplineBreach
        });

        const user = await User.findOne({ firebaseUid: req.user.uid });
        if (user) {
            if (isDisciplineBreach) {
                user.totalBreaches = (user.totalBreaches || 0) + 1;
                user.disciplineScore = Math.max(0, (user.disciplineScore || 100) - 5);
            } else {
                user.disciplineScore = Math.min(100, (user.disciplineScore || 100) + 1);
            }
            await user.save();
        }

        res.status(201).json({ trade, user });

    } catch (error) {
        console.error("Error creating trade:", error);
        res.status(400).json({ message: error.message });
    }
};

// @desc    Add multiple trades (Bulk Import)
// @route   POST /api/trades/bulk
// @access  Private
const importTrades = async (req, res) => {
    console.log('📦 BULK IMPORT REQUEST RECEIVED');
    try {
        const tradesData = req.body;
        if (!Array.isArray(tradesData) || tradesData.length === 0) {
            return res.status(400).json({ message: 'No trades provided' });
        }

        const { email, uid, phone_number, name } = req.user;
        let user;
        
        // Robust Lookup
        if (uid) user = await User.findOne({ firebaseUid: uid });
        if (!user && email) user = await User.findOne({ email });
        if (!user && phone_number) user = await User.findOne({ phoneNumber: phone_number });

        // GHOST USER FIX
        if (!user) {
            console.log("👻 Ghost User Detected during Bulk Import! Creating profile...");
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
                currency: 'USD',
                plan: 'free'
            });
        }

        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const currentTradeCount = await Trade.countDocuments({
            user: req.user.uid,
            date: { $gte: startOfMonth }
        });

        const userPlan = user.plan || 'free';
        let allowedToSaveCount = tradesData.length;
        let warningMessage = null;

        if (userPlan !== 'pro') {
            const LIMIT = 50;
            const remaining = LIMIT - currentTradeCount;
            if (remaining <= 0) {
                return res.status(403).json({ message: 'Free Plan limit (50) reached. Upgrade to Pro.' });
            }
            if (tradesData.length > remaining) {
                allowedToSaveCount = remaining;
                warningMessage = `Plan limit reached. Only ${remaining} trades imported.`;
            }
        }
        const tradesToProcess = tradesData.slice(0, allowedToSaveCount);

        const todayStr = new Date().toISOString().split('T')[0];
        const journalEntry = await JournalEntry.findOne({
            user: req.user.uid,
            date: todayStr
        });

        let breachCount = 0;

        const processedTrades = tradesToProcess.map(trade => {
            const tradeDateObj = new Date(trade.date || new Date());
            const tradeDateStr = tradeDateObj.toISOString().split('T')[0];
            let isBreach = false;

            if (tradeDateStr === todayStr) {
                if (!journalEntry) {
                    isBreach = true;
                } else {
                    if (tradeDateObj < new Date(journalEntry.createdAt)) {
                        isBreach = true;
                    }
                }
            }

            if (isBreach) breachCount++;

            const numEntry = parseFloat(trade.entry || trade.price) || 0;
            const numExit = parseFloat(trade.exit) || 0;
            const numQty = parseFloat(trade.qty) || 0;
            const numFees = parseFloat(trade.fees) || 0;

            let rawPnl = (numExit - numEntry) * numQty;
            if (trade.type === 'SHORT') rawPnl = (numEntry - numExit) * numQty;
            const netPnl = rawPnl - numFees;

            return {
                user: req.user.uid,
                symbol: (trade.symbol || trade.ticker || 'UNKNOWN').toUpperCase(),
                type: trade.type || 'LONG',
                entry: numEntry,
                exit: numExit,
                qty: numQty,
                pnl: rawPnl,
                netPnl: netPnl,
                strategy: trade.strategy || 'General',
                fees: numFees,
                notes: trade.notes || '',
                screenshot: trade.screenshot || null,
                date: tradeDateObj,
                isDisciplineBreach: isBreach
            };
        });

        if (breachCount > 0) {
            user.disciplineScore = Math.max(0, (user.disciplineScore || 100) - (breachCount * 5));
            user.totalBreaches = (user.totalBreaches || 0) + breachCount;
        } else {
            user.disciplineScore = Math.min(100, (user.disciplineScore || 100) + 1);
        }
        await user.save();

        const savedTrades = await Trade.insertMany(processedTrades);
        res.status(201).json({
            success: true,
            trades: savedTrades,
            user,
            warning: warningMessage
        });

    } catch (error) {
        console.error("Bulk Import Overhaul Error:", error);
        res.status(500).json({ message: error.message });
    }
};

const deleteTrade = async (req, res) => {
    try {
        const trade = await Trade.findById(req.params.id);
        if (!trade) return res.status(404).json({ message: 'Trade not found' });
        if (trade.user !== req.user.uid) return res.status(401).json({ message: 'User not authorized' });
        await trade.deleteOne();
        res.status(200).json({ id: req.params.id, message: 'Trade deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const bulkDeleteTrades = async (req, res) => {
    try {
        const { tradeIds } = req.body;
        if (!Array.isArray(tradeIds) || tradeIds.length === 0) {
            return res.status(400).json({ message: 'No trade IDs provided' });
        }
        
        // Ensure user can only delete their own trades
        await Trade.deleteMany({
            _id: { $in: tradeIds },
            user: req.user.uid
        });
        
        res.status(200).json({ message: 'Trades deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateTrade = async (req, res) => {
    try {
        const trade = await Trade.findById(req.params.id);
        if (!trade) return res.status(404).json({ message: 'Trade not found' });
        if (trade.user !== req.user.uid) return res.status(401).json({ message: 'User not authorized' });

        const { symbol, type, entry, exit, qty, strategy, fees, notes, screenshot } = req.body;
        const entryVal = parseFloat(entry);
        const exitVal = parseFloat(exit);
        const qtyVal = parseFloat(qty);
        const feesVal = parseFloat(fees) || 0;

        let pnl = 0;
        if (type === 'LONG') {
            pnl = (exitVal - entryVal) * qtyVal;
        } else {
            pnl = (entryVal - exitVal) * qtyVal;
        }

        trade.symbol = symbol || trade.symbol;
        trade.type = type || trade.type;
        trade.entry = entryVal;
        trade.exit = exitVal;
        trade.qty = qtyVal;
        trade.strategy = strategy || trade.strategy;
        trade.fees = feesVal;
        trade.pnl = pnl;
        trade.netPnl = pnl - feesVal;
        trade.notes = notes || trade.notes;
        trade.screenshot = screenshot || trade.screenshot;

        const updatedTrade = await trade.save();
        res.status(200).json(updatedTrade);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const resetAccount = async (req, res) => {
    try {
        await Trade.deleteMany({ user: req.user.uid });
        await JournalEntry.deleteMany({ user: req.user.uid });
        res.status(200).json({ message: 'Account data reset successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTrades,
    addTrade,
    importTrades,
    updateTrade,
    deleteTrade,
    bulkDeleteTrades,
    resetAccount
};
