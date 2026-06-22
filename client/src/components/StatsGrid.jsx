import React, { useMemo } from 'react';
import { DollarSign, Percent, TrendingUp, Activity, BarChart2 } from 'lucide-react';

import { formatCurrency } from '../utils/formatCurrency';

const StatsCard = ({ title, value, subValue, icon: Icon, valueColor = "text-white" }) => (
    <div className="bg-gray-900 border-y sm:border border-gray-800 rounded-none sm:rounded-xl p-5 shadow-lg flex items-center justify-between hover:border-gray-700 transition-colors w-full">
        <div className="flex flex-col justify-start text-left">
            <p className="text-slate-400 text-xs font-mono uppercase tracking-wider mb-1">{title}</p>
            <h4 className={`text-2xl font-bold font-mono ${valueColor}`}>{value}</h4>
            {subValue && <p className="text-slate-500 text-xs mt-1 font-mono">{subValue}</p>}
        </div>
        <div className="hidden sm:block p-0 md:p-2 bg-transparent md:bg-gray-800/50 rounded-lg text-slate-400 shrink-0">
            <Icon className="w-5 h-5" />
        </div>
    </div>
);

const StatsGrid = ({ trades, currency = 'USD' }) => {
    const stats = useMemo(() => {
        if (!trades || trades.length === 0) {
            return {
                netPnL: 0,
                winRate: 0,
                profitFactor: 0,
                totalTrades: 0,
                winCount: 0,
                lossCount: 0
            };
        }

        let netPnL = 0;
        let winCount = 0;
        let lossCount = 0;
        let grossProfit = 0;
        let grossLoss = 0;

        (Array.isArray(trades) ? trades : []).forEach(trade => {
            // Use netPnl if available, otherwise calculate it manually
            const grossPnl = Number(trade.pnl) || 0;
            const fees = Number(trade.fees) || 0;
            const netVal = trade.netPnl !== undefined ? Number(trade.netPnl) : (grossPnl - fees);

            netPnL += netVal;

            if (netVal > 0) {
                winCount++;
                grossProfit += netVal;
            } else if (netVal < 0) {
                lossCount++;
                grossLoss += Math.abs(netVal);
            }
        });

        const totalTrades = trades.length;
        const winRate = totalTrades > 0 ? (winCount / totalTrades) * 100 : 0;
        const profitFactor = grossLoss === 0 ? (grossProfit > 0 ? Infinity : 0) : (grossProfit / grossLoss);

        return {
            netPnL,
            winRate,
            profitFactor,
            totalTrades,
            winCount,
            lossCount
        };
    }, [trades]);

    // Formatting
    const pnlColor = stats.netPnL >= 0 ? "text-emerald-400" : "text-red-500";
    const pnlFormatted = `${stats.netPnL >= 0 ? '+' : ''}${formatCurrency(Math.abs(stats.netPnL), currency)}`;
    const pfFormatted = stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2);

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 w-full" id="tour-stats-grid">
            <StatsCard
                title="Net P&L"
                value={pnlFormatted}
                icon={DollarSign}
                valueColor={pnlColor}
            />
            <StatsCard
                title="Win Rate"
                value={`${stats.winRate.toFixed(1)}%`}
                subValue={`${stats.winCount}W / ${stats.lossCount}L`}
                icon={Percent}
                valueColor="text-blue-400"
            />
            <StatsCard
                title="Profit Factor"
                value={pfFormatted}
                icon={TrendingUp}
                valueColor="text-purple-400"
            />
            <StatsCard
                title="Total Executions"
                value={stats.totalTrades}
                icon={Activity}
                valueColor="text-white"
            />
        </div>
    );
};

export default StatsGrid;
