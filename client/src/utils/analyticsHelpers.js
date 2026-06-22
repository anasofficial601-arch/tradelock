/**
 * Processes trades to calculate performance metrics by strategy.
 * 
 * @param {Array} trades - Array of trade objects
 * @returns {Array} - Array of strategy performance objects sorted by Net P&L (descending)
 * Example output: [{ name: 'Trend', value: 500, winRate: 60, count: 5 }]
 */
export const getStrategyPerformance = (trades) => {
    if (!trades || !Array.isArray(trades)) return [];

    const strategyStats = {};

    trades.forEach(trade => {
        // Use 'General' or 'Unspecified' if strategy is missing
        const strategy = trade.strategy || 'General';

        if (!strategyStats[strategy]) {
            strategyStats[strategy] = {
                name: strategy,
                totalPnl: 0,
                wins: 0,
                totalTrades: 0
            };
        }

        // Use netPnl if available, otherwise pnl (gross)
        const pnl = trade.netPnl !== undefined ? Number(trade.netPnl) : Number(trade.pnl || 0);

        strategyStats[strategy].totalPnl += pnl;
        strategyStats[strategy].totalTrades += 1;

        if (pnl > 0) {
            strategyStats[strategy].wins += 1;
        }
    });

    // Transform into array and calculate derived metrics
    const result = Object.values(strategyStats).map(stat => {
        const winRate = stat.totalTrades > 0
            ? (stat.wins / stat.totalTrades) * 100
            : 0;

        return {
            name: stat.name,
            value: stat.totalPnl, // Total Net P&L for the chart
            winRate: parseFloat(winRate.toFixed(1)), // Win Rate %
            count: stat.totalTrades // Total Trades
        };
    });

    // Sort by Total P&L (High to Low)
    return result.sort((a, b) => b.value - a.value);
};

export const getHourlyPerformance = (trades) => {
    if (!trades || !Array.isArray(trades)) return [];

    // Initialize 24 hours
    const hours = Array.from({ length: 24 }, (_, i) => ({
        name: i.toString().padStart(2, '0') + ':00',
        hour: i,
        value: 0,
        count: 0,
        wins: 0
    }));

    trades.forEach(trade => {
        const date = new Date(trade.date);
        const hour = date.getHours();
        const pnl = trade.netPnl !== undefined ? Number(trade.netPnl) : Number(trade.pnl || 0);

        if (hours[hour]) {
            hours[hour].value += pnl;
            hours[hour].count += 1;
            if (pnl > 0) hours[hour].wins += 1;
        }
    });

    // Calculate Win Rates and cleanup
    return hours.map(h => ({
        ...h,
        winRate: h.count > 0 ? parseFloat(((h.wins / h.count) * 100).toFixed(1)) : 0
    })).filter(h => h.count > 0); // Optional: Filter out empty hours or keep them? Keeping them is better for time axis usually, but filtering might be cleaner if sparse.
    // User wants "Best Time to Trade", so showing 0 for inactive hours is fine. 
    // Actually, let's keep all active hours.
};

export const getDailyPerformance = (trades) => {
    if (!trades || !Array.isArray(trades)) return [];

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const stats = days.map(d => ({ name: d.substring(0, 3), value: 0, count: 0, wins: 0 }));

    trades.forEach(trade => {
        const date = new Date(trade.date);
        const dayIndex = date.getDay(); // 0-6
        const pnl = trade.netPnl !== undefined ? Number(trade.netPnl) : Number(trade.pnl || 0);

        stats[dayIndex].value += pnl;
        stats[dayIndex].count += 1;
        if (pnl > 0) stats[dayIndex].wins += 1;
    });

    return stats.map(d => ({
        ...d,
        winRate: d.count > 0 ? parseFloat(((d.wins / d.count) * 100).toFixed(1)) : 0
    })).filter(d => d.count > 0 || true); // Keep all days for consistency
};

export const getDirectionalPerformance = (trades) => {
    if (!trades || !Array.isArray(trades)) return [];

    const stats = {
        LONG: { name: 'LONG', value: 0, count: 0, wins: 0 },
        SHORT: { name: 'SHORT', value: 0, count: 0, wins: 0 }
    };

    trades.forEach(trade => {
        const type = trade.type || 'LONG';
        const pnl = trade.netPnl !== undefined ? Number(trade.netPnl) : Number(trade.pnl || 0);

        // Normalize if needed, but mostly it's LONG/SHORT
        let key = 'LONG';
        if (type.toUpperCase().includes('SHORT')) key = 'SHORT';

        if (stats[key]) {
            stats[key].value += pnl;
            stats[key].count += 1;
            if (pnl > 0) stats[key].wins += 1;
        }
    });

    return Object.values(stats).map(s => ({
        ...s,
        winRate: s.count > 0 ? parseFloat(((s.wins / s.count) * 100).toFixed(1)) : 0
    }));
};

export const getSymbolPerformance = (trades) => {
    if (!trades || !Array.isArray(trades)) return [];

    const stats = {};

    trades.forEach(trade => {
        const symbol = trade.symbol ? trade.symbol.toUpperCase() : 'UNKNOWN';
        if (!stats[symbol]) {
            stats[symbol] = {
                name: symbol,
                totalProfit: 0,
                totalLoss: 0,
                winCount: 0,
                count: 0
            };
        }

        const net = trade.netPnl !== undefined ? Number(trade.netPnl) : (Number(trade.pnl) - (trade.fees || 0));

        if (net > 0) {
            stats[symbol].totalProfit += net;
            stats[symbol].winCount++;
        } else {
            // Store as positive for bar height
            stats[symbol].totalLoss += Math.abs(net);
        }
        stats[symbol].count++;
    });

    const result = Object.values(stats).map(stat => ({
        ...stat,
        winRate: stat.count > 0 ? (stat.winCount / stat.count) * 100 : 0,
        netPnl: stat.totalProfit - stat.totalLoss
    }));

    // Sort by Net P&L (Highest gains first) and take top 10
    return result.sort((a, b) => b.netPnl - a.netPnl).slice(0, 10);
};
