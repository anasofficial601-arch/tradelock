import React, { useMemo } from 'react';
import { Brain, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

const SessionInsight = ({ dailyPnl, tradeCount, trades, currency }) => {

    // 1. Advice Logic
    const advice = useMemo(() => {
        if (tradeCount === 0) {
            return "Patience is a financial skill. Stalk the trade, don't chase it.";
        }
        if (tradeCount > 5) {
            return "High activity detected. Slow down. Quality over Quantity.";
        }
        if (dailyPnl > 0) {
            return "You are Green. Protect your capital. Do not give it back.";
        }
        return "Drawdown detected. Reduce size and wait for high-probability setups.";
    }, [dailyPnl, tradeCount]);

    // 2. Mini Stats Logic (Best/Worst Trade)
    const stats = useMemo(() => {
        if (!trades || trades.length === 0) return null;

        // Filter for today's trades only? No, let's just use the passed trades list which should be contextually relevant (usually all valid trades for session)
        // Actually, the prompt says "Today's Best Trade", so we should ideally filter for today if `trades` includes history.
        // Assuming `trades` passed here are already relevant or we filter. Let's filter for safety if dates exist.

        const todayStr = new Date().toDateString();
        const todaysTrades = trades.filter(t => new Date(t.date).toDateString() === todayStr);

        if (todaysTrades.length === 0) return null;

        const bestTrade = [...todaysTrades].sort((a, b) => b.netPnl - a.netPnl)[0];
        const worstTrade = [...todaysTrades].sort((a, b) => a.netPnl - b.netPnl)[0];

        return { best: bestTrade, worst: worstTrade };

    }, [trades]);


    return (
        <div className="w-full h-auto min-h-[90px] bg-gradient-to-r from-slate-900 to-indigo-950/80 border border-indigo-500/30 rounded-xl p-3 flex flex-col shadow-lg relative overflow-hidden animate-in fade-in duration-1000">

            {/* Background Flair */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

            {/* Main Advice Section */}
            <div className="flex gap-4 items-start z-10">
                <div className="p-3 rounded-lg bg-indigo-500/20 border border-indigo-500/50 shadow-inner">
                    <Brain className="w-6 h-6 text-indigo-300 drop-shadow-[0_0_8px_rgba(165,180,252,0.5)]" />
                </div>

                <div className="flex-1">
                    <p className="text-xs font-mono uppercase tracking-wider text-indigo-300/80 mb-1">AI Co-Pilot</p>
                    <h3 className="text-lg md:text-xl font-bold text-white leading-tight shadow-black drop-shadow-md">
                        {advice}
                    </h3>
                </div>
            </div>

            {/* Divider & Mini Stats (Only if trades exist) */}
            {stats && (stats.best || stats.worst) && (
                <div className="mt-4 pt-4 border-t border-indigo-500/20 z-10">
                    <div className="grid grid-cols-2 gap-4">

                        {/* Best Trade */}
                        {stats.best && stats.best.netPnl > 0 && (
                            <div className="flex flex-col">
                                <span className="text-[10px] uppercase tracking-wide text-gray-400 flex items-center gap-1">
                                    <TrendingUp className="w-3 h-3 text-emerald-400" /> Best Trade
                                </span>
                                <div className="mt-1 flex items-baseline gap-2">
                                    <span className="font-bold text-white text-sm">{stats.best.symbol}</span>
                                    <span className="font-mono text-emerald-400 text-sm">+{formatCurrency(stats.best.netPnl, currency)}</span>
                                </div>
                            </div>
                        )}

                        {/* Worst Trade */}
                        {stats.worst && stats.worst.netPnl < 0 && (
                            <div className="flex flex-col">
                                <span className="text-[10px] uppercase tracking-wide text-gray-400 flex items-center gap-1">
                                    <TrendingDown className="w-3 h-3 text-red-400" /> Worst Trade
                                </span>
                                <div className="mt-1 flex items-baseline gap-2">
                                    <span className="font-bold text-white text-sm">{stats.worst.symbol}</span>
                                    <span className="font-mono text-red-400 text-sm">{formatCurrency(stats.worst.netPnl, currency)}</span>
                                </div>
                            </div>
                        )}

                        {/* Fallback if balanced or neutral */}
                        {(!stats.best || stats.best.netPnl <= 0) && (!stats.worst || stats.worst.netPnl >= 0) && (
                            <div className="col-span-2 text-xs text-gray-500 italic">
                                No significant P&L swings yet.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SessionInsight;
