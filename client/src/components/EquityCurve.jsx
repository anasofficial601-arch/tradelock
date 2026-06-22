import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, YAxis, CartesianGrid } from 'recharts';
import { format } from 'date-fns';
import { formatCurrency } from '../utils/formatCurrency';

const EquityCurve = ({ trades, currency = 'USD' }) => {
    const data = useMemo(() => {
        if (!trades || trades.length === 0) return [];

        // 1. Sort trades by date ascending
        const sortedTrades = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date));

        // 2. Calculate Cumulative P&L
        let runningBalance = 0;
        return sortedTrades.map(trade => {
            // Use netPnl if available (includes fees), otherwise calculate manually
            const grossPnl = trade.pnl;
            const fees = trade.fees || 0;
            const netProfit = trade.netPnl !== undefined ? trade.netPnl : (grossPnl - fees);

            runningBalance += netProfit;
            return {
                ...trade,
                balance: runningBalance,
                // Store raw date for sorting/axis, but we can also pre-format if needed
                timestamp: new Date(trade.date).getTime()
            };
        });
    }, [trades]);

    if (!trades || trades.length === 0) {
        // Ghost Chart Data (Simulated Curve)
        const ghostData = [
            { val: 1000 }, { val: 1050 }, { val: 1020 }, { val: 1100 },
            { val: 1080 }, { val: 1150 }, { val: 1120 }, { val: 1200 },
            { val: 1180 }, { val: 1250 }, { val: 1300 },
        ];

        return (
            <div className="w-full max-w-full h-auto relative bg-gray-900 border-y sm:border border-gray-800 rounded-none sm:rounded-xl p-4 shadow-lg flex flex-col overflow-hidden">
                {/* Header mimicking the real one but dimmed */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center items-start gap-2 mb-4 opacity-30 pointer-events-none">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider font-mono flex items-center gap-2">
                        Equity Curve
                    </h3>
                    <span className="font-mono text-lg font-bold text-gray-600">
                        {formatCurrency(0, currency)}
                    </span>
                </div>

                <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                    <p className="text-gray-600 text-xs font-mono uppercase tracking-[0.2em] bg-gray-950/80 px-4 py-2 rounded-full backdrop-blur-sm border border-gray-800 shadow-lg animate-pulse">
                        Awaiting Trade Data...
                    </p>
                </div>

                <div className="w-full h-[250px] sm:h-[400px] opacity-10 animate-pulse grayscale pointer-events-none mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={ghostData}>
                            <defs>
                                <linearGradient id="ghostGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#9ca3af" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#9ca3af" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} vertical={false} />
                            <Area
                                type="monotone"
                                dataKey="val"
                                stroke="#6b7280"
                                fill="url(#ghostGradient)"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        );
    }

    // Determine Color based on Total Balance (Last point)
    const currentBalance = data[data.length - 1].balance;
    const isPositive = currentBalance >= 0;
    const color = isPositive ? '#10b981' : '#ef4444'; // emerald-500 : red-500
    const gradientId = "equityGradient";

    const formatYAxis = (value) => {
        return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
            notation: "compact",
            compactDisplay: "short",
            style: 'currency',
            currency: currency,
            maximumFractionDigits: 1
        }).format(value);
    };

    return (
        <div className="w-full max-w-full h-auto bg-gray-900 border-y sm:border border-gray-800 rounded-none sm:rounded-xl p-4 shadow-lg flex flex-col" id="tour-equity-curve">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center items-start gap-2 mb-4">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider font-mono flex items-center gap-2">
                    Equity Curve
                </h3>
                <span className={`font-mono text-lg font-bold ${isPositive ? 'text-emerald-400' : 'text-red-500'}`}>
                    {isPositive ? '+' : ''}{formatCurrency(currentBalance, currency)}
                </span>
            </div>

            <div className="w-full h-[250px] sm:h-[400px] mt-2">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} vertical={false} />
                        <XAxis
                            dataKey="date"
                            tickFormatter={(str) => format(new Date(str), 'MMM dd')}
                            stroke="#374151"
                            tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }}
                            tickLine={false}
                            axisLine={false}
                            minTickGap={0}
                        />
                        <YAxis
                            hide={false}
                            stroke="#374151"
                            tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={formatYAxis}
                            width={40}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6', borderRadius: '0.5rem' }}
                            itemStyle={{ color: color, fontFamily: 'monospace' }}
                            labelStyle={{ color: '#9ca3af', marginBottom: '0.25rem', fontSize: '0.75rem' }}
                            labelFormatter={(str) => format(new Date(str), 'MMM dd, yyyy HH:mm')}
                            formatter={(value) => [
                                <span className="font-bold text-gray-200">{formatCurrency(value, currency)}</span>,
                                "Balance"
                            ]}
                        />
                        <Area
                            type="monotone"
                            dataKey="balance"
                            stroke={color}
                            fill={`url(#${gradientId})`}
                            strokeWidth={2}
                            animationDuration={1000}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default EquityCurve;
