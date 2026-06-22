import { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ComposedChart, Line, Legend, PieChart, Pie, AreaChart, Area } from 'recharts';
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import api from '../api';
import Sidebar from '../components/Sidebar';
import { BarChart2, Lock } from 'lucide-react';
import WaitlistModal from '../components/WaitlistModal';
import { getStrategyPerformance, getHourlyPerformance, getDailyPerformance, getDirectionalPerformance, getSymbolPerformance } from '../utils/analyticsHelpers';
import { formatCurrency } from '../utils/formatCurrency';

const Analytics = ({ user }) => {
    const [trades, setTrades] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);
    const [chartMode, setChartMode] = useState('strategy'); // 'strategy' | 'symbol'

    useEffect(() => {
        if (user) {
            fetchTrades();
        }
    }, [user]);

    const fetchTrades = async () => {
        setLoading(true);
        try {
            const res = await api.get('/trades');
            const fetchedTrades = res.data;
            setTrades(fetchedTrades);

            // Auto-detect Chart Mode
            if (fetchedTrades.length > 0) {
                const generalCount = fetchedTrades.filter(t => !t.strategy || t.strategy === 'General').length;
                const generalRatio = generalCount / fetchedTrades.length;
                if (generalRatio > 0.9) {
                    setChartMode('symbol');
                } else {
                    setChartMode('strategy');
                }
            }
        } catch (err) {
            console.error("Failed to fetch trades", err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    // --- Analytics Data Calculation ---
    // 1. Profit by Strategy (Enhanced for Matrix)
    const strategyData = useMemo(() => {
        const rawTrades = Array.isArray(trades) ? trades : [];
        const groups = {};

        rawTrades.forEach(t => {
            const strat = t.strategy || 'General';
            if (!groups[strat]) groups[strat] = { name: strat, totalProfit: 0, totalLoss: 0, winCount: 0, count: 0 };

            const net = t.netPnl !== undefined ? Number(t.netPnl) : (Number(t.pnl) - (t.fees || 0));

            if (net > 0) {
                groups[strat].totalProfit += net;
                groups[strat].winCount++;
            } else {
                // Store as positive for bar height, but track as loss
                groups[strat].totalLoss += Math.abs(net);
            }
            groups[strat].count++;
        });

        return Object.values(groups).map(g => ({
            ...g,
            winRate: g.count > 0 ? (g.winCount / g.count) * 100 : 0
        })).sort((a, b) => b.totalProfit - a.totalProfit);
    }, [trades]);

    // 2. Performance by Hour
    const hourlyData = useMemo(() => getHourlyPerformance(Array.isArray(trades) ? trades : []), [trades]);

    // 3. Performance by Day
    const dailyData = useMemo(() => getDailyPerformance(Array.isArray(trades) ? trades : []), [trades]);


    // 4. Long vs Short
    const directionalData = useMemo(() => getDirectionalPerformance(Array.isArray(trades) ? trades : []), [trades]);

    // symbol data
    const symbolData = useMemo(() => getSymbolPerformance(Array.isArray(trades) ? trades : []), [trades]);


    // 5. Win Rate Distribution (Donut)
    const winRateData = useMemo(() => {
        const rawTrades = Array.isArray(trades) ? trades : [];
        let wins = 0;
        let losses = 0;
        let breakeven = 0;

        rawTrades.forEach(t => {
            const net = t.netPnl !== undefined ? Number(t.netPnl) : (Number(t.pnl) - (t.fees || 0));
            if (net > 0) wins++;
            else if (net < 0) losses++;
            else breakeven++;
        });

        return [
            { name: 'Wins', value: wins, color: '#10b981' }, // Emerald-500
            { name: 'Losses', value: losses, color: '#ef4444' }, // Red-500
            { name: 'Break-even', value: breakeven, color: '#6b7280' } // Gray-500
        ];
    }, [trades]);

    const totalTrades = (winRateData[0].value + winRateData[1].value + winRateData[2].value);
    const overallWinRate = totalTrades > 0 ? (winRateData[0].value / totalTrades) * 100 : 0;

    // 6. Account Growth (Area)
    const accountGrowthData = useMemo(() => {
        const rawTrades = Array.isArray(trades) ? [...trades] : [];
        // Sort by date ascending
        rawTrades.sort((a, b) => new Date(a.date || a.openTime) - new Date(b.date || b.openTime));

        let cumulative = 0;
        return rawTrades.map(t => {
            const net = t.netPnl !== undefined ? Number(t.netPnl) : (Number(t.pnl) - (t.fees || 0));
            cumulative += net;
            return {
                date: t.date || t.openTime, // Keep raw for now, formatter will handle display
                value: cumulative
            };
        });
    }, [trades]);

    // 7. Midnight Bug Check
    const hasTimeData = useMemo(() => {
        const rawTrades = Array.isArray(trades) ? trades : [];
        if (rawTrades.length === 0) return false;
        // Returns true if AT LEAST ONE trade has non-midnight time
        return rawTrades.some(t => {
            const d = new Date(t.date || t.openTime);
            return d.getHours() !== 0 || d.getMinutes() !== 0;
        });
    }, [trades]);


    // Helper for Compact Axis Labels (e.g. ₹24k)
    const formatCompact = (value, currency = 'USD') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD',
            notation: "compact",
            maximumFractionDigits: 1
        }).format(value);
    };

    // Custom Tooltip for Matrix
    const MatrixTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-gray-950/90 border border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-md min-w-[200px]">
                    <p className="font-bold text-white mb-2 text-lg font-mono">{label}</p>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-400">Total Profit</span>
                            <span className="text-emerald-400 font-mono font-bold">+{formatCurrency(data.totalProfit, user?.currency)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-400">Total Loss</span>
                            <span className="text-red-400 font-mono font-bold">-{formatCurrency(data.totalLoss, user?.currency)}</span>
                        </div>
                        <div className="h-px bg-gray-800 my-2"></div>
                        <div className="flex justify-between items-center">
                            <span className="text-blue-400 font-bold text-xs uppercase tracking-wider">Win Rate</span>
                            <span className="text-white font-mono font-bold">{data.winRate.toFixed(1)}%</span>
                        </div>
                    </div>
                </div>
            );
        }
        return null;
    };

    // Render Matrix Chart
    const renderStrategicMatrix = (data) => (
        <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                    <linearGradient id="winGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity={0.8} />
                        <stop offset="100%" stopColor="#059669" stopOpacity={0.4} />
                    </linearGradient>
                    <linearGradient id="lossGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EF4444" stopOpacity={0.8} />
                        <stop offset="100%" stopColor="#B91C1C" stopOpacity={0.4} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} vertical={false} />
                <XAxis
                    dataKey="name"
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                />
                {/* Left Axis: PnL */}
                <YAxis
                    yAxisId="left"
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => formatCompact(val, user?.currency)}
                />
                {/* Right Axis: Win Rate % */}
                <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#3B82F6"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    unit="%"
                />
                <Tooltip content={<MatrixTooltip />} cursor={{ fill: '#374151', opacity: 0.1 }} />
                <Legend iconType="circle" layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: '20px', fontSize: '10px' }} />

                {/* Bars */}
                <Bar yAxisId="left" dataKey="totalProfit" name="Gross Profit" fill="url(#winGradient)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar yAxisId="left" dataKey="totalLoss" name="Gross Loss" fill="url(#lossGradient)" radius={[4, 4, 0, 0]} maxBarSize={40} />

                {/* Line */}
                <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="winRate"
                    name="Win Rate %"
                    stroke="#3B82F6"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#1d4ed8", strokeWidth: 2, stroke: "#60a5fa" }}
                    activeDot={{ r: 6, fill: "#60a5fa", stroke: "#fff" }}
                />
            </ComposedChart>
        </ResponsiveContainer>
    );

    // Custom Tooltip (Restored for Standard Bar Charts)
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-gray-900 border border-gray-700 p-3 rounded-lg shadow-xl">
                    <p className="font-bold text-white mb-1">{label}</p>
                    <p className={`text-sm ${data.value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        Net P&L: {formatCurrency(data.value, user?.currency)}
                    </p>
                    <p className="text-xs text-blue-300 mt-1">
                        Win Rate: {data.winRate}%
                    </p>
                    <p className="text-xs text-gray-500">
                        Trades: {data.count}
                    </p>
                </div>
            );
        }
        return null;
    };

    // Common Chart Props (For other charts)
    const commonChartProps = {
        margin: { top: 20, right: 30, left: 10, bottom: 20 }
    };

    const renderBarChart = (data, xKey, yFormatter) => (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} vertical={false} />
                <XAxis
                    dataKey={xKey}
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                />
                <YAxis
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => formatCompact(val, user?.currency)}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#374151', opacity: 0.1 }} />
                <Bar dataKey="value" radius={[4, 4, 4, 4]} maxBarSize={50}>
                    {data.map((entry, index) => (
                        <Cell
                            key={`cell-${index}`}
                            fill={entry.value >= 0 ? '#10b981' : '#ef4444'}
                        />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );

    // Render Win Rate Donut
    const renderWinRateChart = () => (
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie
                    data={winRateData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                >
                    {winRateData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                    formatter={(value, name) => [value, name]}
                />
                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
                    <tspan x="50%" dy="-0.5em" fontSize="24" fontWeight="bold" fill="#10b981">
                        {overallWinRate.toFixed(1)}%
                    </tspan>
                    <tspan x="50%" dy="1.5em" fontSize="12" fill="#9CA3AF">
                        Win Rate
                    </tspan>
                </text>
            </PieChart>
        </ResponsiveContainer>
    );

    // Render Account Growth Area
    const renderAccountGrowthChart = () => (
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={accountGrowthData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                    <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis
                    dataKey="date"
                    hide={true} // Cleaner look for sparkline style, or false if detailed
                />
                <YAxis
                    hide={false}
                    orientation="right"
                    tickFormatter={(val) => formatCompact(val, user?.currency)}
                    stroke="#4B5563"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                />
                <Tooltip
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }}
                    labelFormatter={(label) => new Date(label).toLocaleDateString()}
                    formatter={(value) => [formatCurrency(value, user?.currency), 'Net P&L']}
                />
                <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#growthGradient)"
                />
            </AreaChart>
        </ResponsiveContainer>
    );

    return (
        <div className="flex h-screen bg-black text-white overflow-hidden font-sans">
            {/* Sidebar */}
            <Sidebar onLogout={handleLogout} user={user} />

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative ml-0 lg:ml-20 pb-20 lg:pb-0">

                {/* Header */}
                <div className="w-full py-4 px-4 sm:px-6 border-b border-gray-800 bg-gray-900/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 hidden sm:block">
                            <BarChart2 className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-lg sm:text-xl font-bold tracking-wide text-white uppercase">PERFORMANCE ANALYTICS</h1>
                            <p className="text-[10px] sm:text-xs text-gray-500 font-mono sm:hidden uppercase">Visual Edge & Data</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 overflow-y-auto space-y-6">
                    {/* Row 1: Account Growth (New) */}
                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 shadow-lg h-auto flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-200">Account Growth</h3>
                            <div className="text-[10px] sm:text-xs text-gray-500 font-mono">Cumulative Net P&L</div>
                        </div>
                        <div className="w-full h-[200px] sm:h-[400px]">
                            {renderAccountGrowthChart()}
                        </div>
                    </div>

                    {/* Row 2: Matrix & Win Rate */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Strategic Performance Matrix (Large - 2 cols) */}
                        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 shadow-lg h-auto flex flex-col">
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                                <div>
                                    <h3 className="text-base sm:text-lg font-semibold text-gray-200">
                                        {chartMode === 'strategy' ? 'Strategic Performance' : 'Top Symbols Performance'}
                                    </h3>
                                    <div className="text-[10px] sm:text-xs text-gray-500 font-mono mt-1">Wins (Green) vs Losses (Red) & Win Rate (Blue)</div>
                                </div>

                                {/* Toggle Control */}
                                <div className="bg-gray-800 p-1 rounded-lg flex items-center shadow-inner w-full sm:w-auto overflow-hidden">
                                    <button
                                        onClick={() => setChartMode('strategy')}
                                        className={`flex-1 sm:flex-none px-3 py-1.5 text-[10px] sm:text-xs font-medium rounded-md transition-all ${chartMode === 'strategy'
                                            ? 'bg-gray-700 text-white shadow-sm'
                                            : 'text-gray-400 hover:text-gray-300'
                                            }`}
                                    >
                                        By Strategy
                                    </button>
                                    <button
                                        onClick={() => setChartMode('symbol')}
                                        className={`flex-1 sm:flex-none px-3 py-1.5 text-[10px] sm:text-xs font-medium rounded-md transition-all ${chartMode === 'symbol'
                                            ? 'bg-gray-700 text-white shadow-sm'
                                            : 'text-gray-400 hover:text-gray-300'
                                            }`}
                                    >
                                        By Ticker
                                    </button>
                                </div>
                            </div>
                            <div className="w-full h-[250px] sm:h-[400px]">
                                {renderStrategicMatrix(chartMode === 'strategy' ? strategyData : symbolData)}
                            </div>
                        </div>

                        {/* Win Rate Distribution (1 col) */}
                        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 shadow-lg h-[300px] sm:h-[400px] flex flex-col relative">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-base sm:text-lg font-semibold text-gray-200">Win Rate</h3>
                                <div className="text-[10px] sm:text-xs text-emerald-400 font-mono">{totalTrades} Trades</div>
                            </div>
                            <div className="flex-1 w-full min-h-0">
                                {renderWinRateChart()}
                            </div>
                        </div>
                    </div>

                    {/* Row 2: Grid of Charts (Gated) */}
                    <div className="relative">
                        {user?.plan !== 'pro' && (
                            <div className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl border border-gray-800">
                                <div className="p-4 bg-indigo-500/10 rounded-full mb-4 animate-pulse">
                                    <Lock className="w-8 h-8 text-indigo-400" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Unlock Deep Analytics</h3>
                                <p className="text-gray-400 text-sm mb-6 max-w-sm text-center">
                                    Analyze your hourly performance, daily consistency, and bias.
                                </p>
                                <button
                                    onClick={() => setIsWaitlistOpen(true)}
                                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
                                >
                                    Join Pro Waitlist
                                </button>
                            </div>
                        )}

                        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${user?.plan !== 'pro' ? 'opacity-20 pointer-events-none select-none' : ''}`}>
                            {/* Chart A: By Hour (Hidden if Midnight Bug) */}
                            {hasTimeData ? (
                                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg h-[350px] flex flex-col">
                                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Hourly Performance</h3>
                                    <div className="flex-1 w-full min-h-0">
                                        {renderBarChart(hourlyData, 'name')}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg h-[350px] flex flex-col items-center justify-center text-center opacity-75">
                                    <div className="p-3 bg-yellow-500/10 rounded-full mb-4">
                                        <BarChart2 className="w-8 h-8 text-yellow-500/50" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-300 mb-2">Hourly Analysis Unavailable</h3>
                                    <p className="text-sm text-gray-500 max-w-xs">
                                        Please import trades with exact timestamps (HH:MM) to unlock this insight.
                                    </p>
                                </div>
                            )}

                            {/* Chart B: By Day */}
                            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg h-[350px] flex flex-col">
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Daily Consistency</h3>
                                <div className="flex-1 w-full min-h-0">
                                    {renderBarChart(dailyData, 'name')}
                                </div>
                            </div>

                            {/* Chart C: Long vs Short */}
                            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg h-[350px] flex flex-col">
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Long vs Short</h3>
                                <div className="flex-1 w-full min-h-0">
                                    {renderBarChart(directionalData, 'name')}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <WaitlistModal
                isOpen={isWaitlistOpen}
                onClose={() => setIsWaitlistOpen(false)}
                user={user}
            />


        </div>
    );
};

export default Analytics;
