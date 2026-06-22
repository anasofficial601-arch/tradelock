const Trade = require('../models/Trade');
const User = require('../models/User');

const checkTradeLimit = async (req, res, next) => {
    try {
        // 1. Get User Plan
        if (req.user.plan === 'pro') {
            return next();
        }

        // 2. If 'free', count trades in current month
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        // Filter by user and createdAt range
        const tradeCount = await Trade.countDocuments({
            user: req.user._id,
            createdAt: {
                $gte: startOfMonth,
                $lte: endOfMonth
            }
        });

        const LIMIT = 50;

        if (tradeCount >= LIMIT) {
            return res.status(403).json({
                message: "Free limit reached. Upgrade to Pro to log more trades."
            });
        }

        next();

    } catch (error) {
        console.error("Check Limit Error:", error);
        res.status(500).json({ message: "Server Error checking limits" });
    }
};

module.exports = { checkTradeLimit };
