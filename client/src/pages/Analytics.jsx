import { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import api from '../api';
import Sidebar from '../components/Sidebar';
import { BarChart2, Lock } from 'lucide-react';
import WaitlistModal from '../components/WaitlistModal';
import { getStrategyPerformance, getHourlyPerformance, getDailyPerformance, getDirectionalPerformance } from '../utils/analyticsHelpers';
import { formatCurrency } from '../utils/formatCurrency';

const Analytics = ({ user }) => {
    const [trades, setTrades] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);

    useEffect(() => {
        if (user) {
            fetchTrades();
        }
    }, [user]);

    const fetchTrades = async () => {
        setLoading(true);
        try {
            const res = await api.get('/trades');
            setTrades(res.data);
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
    // 1. Profit by Strategy
    const strategyData = useMemo(() => getStrategyPerformance(Array.isArray(trades) ? trades : []), [trades]);

    // 2. Performance by Hour
    const hourlyData = useMemo(() => getHourlyPerformance(Array.isArray(trades) ? trades : []), [trades]);

    // 3. Performance by Day
    const dailyData = useMemo(() => getDailyPerformance(Array.isArray(trades) ? trades : []), [trades]);

    // 4. Long vs Short
    const directionalData = useMemo(() => getDirectionalPerformance(Array.isArray(trades) ? trades : []), [trades]);


    // Helper for Compact Axis Labels (e.g. ₹24k)
    const formatCompact = (value, currency = 'USD') => {
        const formatter = Intl.NumberFormat('en-US', {
            notation: "compact",
            maximumFractionDigits: 1
        });
        const cleanVal = formatter.format(value);

        // Get symbol
        let symbol = '$';
        if (currency === 'INR') symbol = '₹';
        else if (currency === 'EUR') symbol = '€';
        else if (currency === 'GBP') symbol = '£';

        return `${symbol}${cleanVal}`;
    };

    // Custom Tooltip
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

    // Common Chart Props
    const commonChartProps = {
        margin: { top: 20, right: 30, left: 10, bottom: 20 }
    };

    const renderBarChart = (data, xKey, yFormatter) => (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} {...commonChartProps}>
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

    return (
        <div className="flex h-screen bg-black text-white overflow-hidden font-sans">
            {/* Sidebar */}
            <Sidebar onLogout={handleLogout} />

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative ml-20">

                {/* Header */}
                <div className="w-full py-4 px-6 border-b border-gray-800 bg-gray-900/50 flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                        <BarChart2 className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-wide text-white">PERFORMANCE ANALYTICS</h1>
                    </div>
                </div>

                <div className="p-6 overflow-y-auto space-y-6">
                    {/* Row 1: Profit by Strategy (Large) */}
                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg h-[400px] flex flex-col">
                        <h3 className="text-lg font-semibold text-gray-200 mb-6">Profit by Strategy</h3>
                        <div className="flex-1 w-full min-h-0">
                            {renderBarChart(strategyData, 'name')}
                        </div>
                    </div>

                    {/* Row 2: Grid of Charts (Gated) */}
                    <div className="relative">
                        {user?.plan === 'free' && (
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

                        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${user?.plan === 'free' ? 'opacity-20 pointer-events-none select-none' : ''}`}>
                            {/* Chart A: By Hour */}
                            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg h-[350px] flex flex-col">
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Hourly Performance</h3>
                                <div className="flex-1 w-full min-h-0">
                                    {renderBarChart(hourlyData, 'name')}
                                </div>
                            </div>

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
