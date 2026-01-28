import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { Plus, ShieldCheck, Unlock, LogOut, Trash2, Pencil, AlertTriangle, Skull, Flame, Shield, Info } from 'lucide-react';
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import api from '../api';
import TradeForm from '../components/TradeForm';
import EquityCurve from '../components/EquityCurve';
import StatsGrid from '../components/StatsGrid';
import Sidebar from '../components/Sidebar';
import ProtocolModal from '../components/ProtocolModal';
import RiskGauge from '../components/RiskGauge';
import MarketSessions from '../components/MarketSessions';
import SessionInsight from '../components/SessionInsight';
import OnboardingTour from '../components/OnboardingTour';
import WaitlistModal from '../components/WaitlistModal';

const Dashboard = ({ user, onUpdate }) => {
    const [trades, setTrades] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isSessionUnlocked, setIsSessionUnlocked] = useState(false);

    // Onboarding State
    const [showOnboarding, setShowOnboarding] = useState(false);

    // Modal State
    const [isProtocolModalOpen, setProtocolModalOpen] = useState(false);
    const [isWaitlistOpen, setIsWaitlistOpen] = useState(false); // New state (Risk Gauge Trigger)

    // Kill Switch Timer State
    const [timeRemaining, setTimeRemaining] = useState('');

    useEffect(() => {
        if (user) {
            fetchData(user.uid);
            // Trigger tour if not seen
            if (!user.hasCompletedTutorial) {
                // Small delay to ensure DOM is ready
                setTimeout(() => setShowOnboarding(true), 1500);
            }
        }
    }, [user]);

    const fetchData = async (userId) => {
        setLoading(true);
        try {
            const todayStr = new Date().toISOString().split('T')[0];
            const [tradesRes, statusRes] = await Promise.all([
                api.get('/trades'),
                api.get(`/journal/status?date=${todayStr}`)
            ]);
            setTrades(tradesRes.data);
            setIsSessionUnlocked(statusRes.data.isUnlocked);

            // Auto-open modal if not unlocked
            if (!statusRes.data.isUnlocked) {
                setProtocolModalOpen(true);
            }
        } catch (err) {
            console.error("Failed to fetch data", err);
            // Defensive: ensure trades is still an array on error
            setTrades([]);
        } finally {
            setLoading(false);
        }
    };

    // Refresh status helper (passed to modal)
    const checkStatus = async () => {
        try {
            const todayStr = new Date().toISOString().split('T')[0];
            const res = await api.get(`/journal/status?date=${todayStr}`);
            setIsSessionUnlocked(res.data.isUnlocked);
        } catch (err) {
            console.error("Failed to check status", err);
        }
    };

    // Calculate Lock Status
    const maxLossSetting = user?.maxDailyLoss || 0;
    const MAX_DAILY_LOSS = maxLossSetting > 0 ? -maxLossSetting : -Infinity;

    // Debugging Production Issue
    console.log('DEBUG TRADES STATE:', { type: typeof trades, isArray: Array.isArray(trades), value: trades });

    const dailyNetPnl = useMemo(() => {
        const today = new Date().toDateString();
        const safeTrades = Array.isArray(trades) ? trades : [];
        return safeTrades
            .filter(t => new Date(t.date).toDateString() === today)
            .reduce((acc, t) => {
                const net = t.netPnl !== undefined ? t.netPnl : (t.pnl - (t.fees || 0));
                return acc + net;
            }, 0);
    }, [trades]);

    // System is only "Ready" if unlocked AND risk is safe
    const isRiskBreached = user?.plan === 'pro' && MAX_DAILY_LOSS !== -Infinity && dailyNetPnl <= MAX_DAILY_LOSS;
    const isSystemReady = isSessionUnlocked && !isRiskBreached;
    const isLocked = !isSystemReady;

    useEffect(() => {
        if (!isRiskBreached) return;

        const calculateTimeLeft = () => {
            const now = new Date();
            const midnight = new Date();
            midnight.setHours(24, 0, 0, 0);
            const diff = midnight - now;

            if (diff <= 0) {
                return 0; // Midnight passed
            }
            return diff;
        };

        const formatTime = (ms) => {
            const totalSeconds = Math.floor(ms / 1000);
            const h = Math.floor(totalSeconds / 3600);
            const m = Math.floor((totalSeconds % 3600) / 60);
            const s = totalSeconds % 60;
            return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        };

        // Initial set
        const msLeft = calculateTimeLeft();
        setTimeRemaining(formatTime(msLeft));

        const timer = setInterval(() => {
            const ms = calculateTimeLeft();
            if (ms <= 0) {
                // Time's up! Reload page to reset for new day
                clearInterval(timer);
                window.location.reload();
            } else {
                setTimeRemaining(formatTime(ms));
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [isRiskBreached]);

    // Auto-Open Modal if Locked (not Risk)
    useEffect(() => {
        if (!loading && !isSessionUnlocked && !isProtocolModalOpen && user) {
            // Optional: Auto-open logic here
        }
    }, [loading, isSessionUnlocked, user]);

    const [editingTrade, setEditingTrade] = useState(null);

    const handleAddTrade = async (tradeData) => {
        try {
            const res = await api.post('/trades', tradeData);
            setTrades([res.data, ...(Array.isArray(trades) ? trades : [])]);
        } catch (err) {
            console.error("Failed to add trade", err);
            alert("Failed to execute trade");
        }
    };

    const handleUpdateTrade = async (id, updatedData) => {
        try {
            const res = await api.put(`/trades/${id}`, updatedData);
            setTrades((Array.isArray(trades) ? trades : []).map(t => t._id === id ? res.data : t));
            setEditingTrade(null); // Exit edit mode
        } catch (err) {
            console.error("Failed to update trade", err);
            alert("Failed to update trade");
        }
    };

    const handleDeleteTrade = async (tradeId) => {
        if (!window.confirm('Are you sure you want to delete this trade?')) return;
        try {
            await api.delete(`/trades/${tradeId}`);
            setTrades((Array.isArray(trades) ? trades : []).filter(t => t._id !== tradeId));
            // If deleting the trade currently being edited, cancel edit
            if (editingTrade && editingTrade._id === tradeId) {
                setEditingTrade(null);
            }
        } catch (err) {
            console.error("Failed to delete trade", err);
        }
    };

    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/', { replace: true });
            navigate('/login');
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    return (
        <div className="flex min-h-screen h-auto bg-black text-white font-sans selection:bg-emerald-500/30 overflow-x-hidden">
            {/* NEW SIDEBAR */}
            <Sidebar onLogout={handleLogout} />

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 flex flex-col h-full relative ml-20">

                {/* STATUS BANNER */}
                <div className={`relative w-full py-3 px-6 font-bold tracking-[0.2em] uppercase transition-colors duration-500 shadow-xl z-20 flex items-center justify-between border-b ${isRiskBreached
                    ? 'bg-red-950/90 text-red-500 border-red-500/30'
                    : isSessionUnlocked
                        ? 'bg-emerald-950/90 text-emerald-400 border-emerald-500/30'
                        : 'bg-indigo-950/90 text-indigo-400 border-indigo-500/30'
                    }`}>

                    {/* LEFT: BRAND */}
                    <div id="tour-welcome" className="flex items-center gap-3 z-30">
                        <ShieldCheck className={`w-5 h-5 ${isSystemReady ? 'text-emerald-400' : 'text-indigo-400'}`} />
                        <span className="hidden sm:inline">TRADELOCK OS v1.0</span>
                    </div>

                    {/* CENTER: TRADER HUD */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-8">

                        {/* 1. STREAK BADGE */}
                        <div id="tour-streak" className="flex items-center gap-2 text-orange-500 group cursor-help" title="Daily Journal Streak">
                            <Flame className="w-5 h-5 fill-orange-500 animate-pulse" />
                            <span className="font-mono text-xl">{user?.currentStreak || 0}</span>
                            {/* Tooltip */}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-2 bg-black border border-gray-800 rounded text-[10px] text-gray-400 hidden group-hover:block whitespace-nowrap z-50 shadow-xl">
                                Daily Streak
                            </div>
                        </div>

                        {/* 2. SYSTEM STATUS (THE LOCK) */}
                        <div className="flex items-center gap-2">
                            <Unlock id="tour-kill-switch" className={`w-5 h-5 ${!isSystemReady && 'text-indigo-400'}`} />
                            <span className="text-sm whitespace-nowrap">
                                {isRiskBreached
                                    ? "DAILY LOSS LIMIT"
                                    : isSessionUnlocked
                                        ? "SYSTEM READY"
                                        : "LOCKED"}
                            </span>
                        </div>

                        {/* 3. DISCIPLINE SCORE */}
                        <div className="group relative flex items-center gap-2 cursor-help">
                            <Shield className={`w-5 h-5 ${(user?.disciplineScore || 100) >= 90 ? 'text-emerald-500' :
                                (user?.disciplineScore || 100) >= 70 ? 'text-yellow-500' : 'text-red-500'
                                }`} />
                            <span className={`font-mono text-xl ${(user?.disciplineScore || 100) >= 90 ? 'text-emerald-400' :
                                (user?.disciplineScore || 100) >= 70 ? 'text-yellow-400' : 'text-red-400'
                                }`}>
                                {user?.disciplineScore || 100}%
                            </span>

                            {/* Tooltip */}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-48 bg-black border border-gray-800 p-2 rounded text-[10px] text-gray-400 hidden group-hover:block z-50 shadow-xl text-center">
                                Discipline Score
                            </div>
                        </div>

                    </div>

                    {/* RIGHT: ACTIONS */}
                    <div className="flex items-center gap-4 z-30">
                        <button
                            id="tour-protocol"
                            onClick={() => setProtocolModalOpen(true)}
                            className={`text-xs px-3 py-1 rounded border transition-colors ${isSessionUnlocked
                                ? 'bg-emerald-900/50 hover:bg-emerald-800 border-emerald-700 text-emerald-200'
                                : 'bg-indigo-900/50 hover:bg-indigo-800 border-indigo-700 text-indigo-200'
                                }`}
                        >
                            PROTOCOL
                        </button>
                    </div>
                </div>

                {/* Content Scrollable Area */}
                <div className={`flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 space-y-6 ${isLocked ? 'filter blur-sm pointer-events-none' : ''}`}>
                    {/* 1. TOP STATS ROW */}
                    <div id="tour-stats">
                        <StatsGrid trades={Array.isArray(trades) ? trades : []} currency={user?.currency || 'USD'} />
                    </div>

                    {/* 2. MAIN GRID (Chart Left, Trade Form Right) */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* LEFT COLUMN (Span 2) */}
                        <div className="lg:col-span-2 flex flex-col gap-6">
                            {/* Item 1: Equity Curve (Main Chart) */}
                            <EquityCurve trades={Array.isArray(trades) ? trades : []} currency={user?.currency || 'USD'} />

                            {/* Item 2: Risk Gauge (Pinned below chart) */}
                            <RiskGauge
                                user={user}
                                currentPnl={dailyNetPnl}
                                openWaitlist={() => setIsWaitlistOpen(true)}
                            />

                            {/* Item 3: Market Sessions Bar */}
                            <MarketSessions />

                            {/* Item 4: Session Insights / AI Co-Pilot */}
                            <SessionInsight
                                dailyPnl={dailyNetPnl}
                                tradeCount={(Array.isArray(trades) ? trades : []).filter(t => new Date(t.date).toDateString() === new Date().toDateString()).length}
                                trades={Array.isArray(trades) ? trades : []}
                                currency={user?.currency || 'USD'}
                            />
                        </div>

                        {/* RIGHT COLUMN (Span 1) */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-6">
                                <TradeForm
                                    onAddTrade={handleAddTrade}
                                    onUpdateTrade={handleUpdateTrade}
                                    initialData={editingTrade}
                                    onCancelEdit={() => setEditingTrade(null)}
                                    isLocked={isLocked}
                                    currency={user?.currency || 'USD'}
                                    plan={user?.plan || 'free'}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Recent Executions Table (Outside Grid, pushed down) */}
                    <div id="tour-recent-trades" className="min-h-[300px] bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden flex flex-col">
                        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900">
                            <h3 className="text-sm font-semibold text-gray-300">RECENT EXECUTIONS</h3>
                            <span className="text-xs font-mono text-gray-500">{(Array.isArray(trades) ? trades : []).length} RECENT</span>
                        </div>

                        <div className="overflow-auto flex-1">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-950 text-gray-500 text-xs font-mono uppercase sticky top-0">
                                    <tr>
                                        <th className="p-3 border-b border-gray-800">Date</th>
                                        <th className="p-3 border-b border-gray-800">Symbol</th>
                                        <th className="p-3 border-b border-gray-800">Strategy</th>
                                        <th className="p-3 border-b border-gray-800">Type</th>
                                        <th className="p-3 border-b border-gray-800">Entry</th>
                                        <th className="p-3 border-b border-gray-800">Exit</th>
                                        <th className="p-3 border-b border-gray-800">Notes</th>
                                        <th className="p-3 border-b border-gray-800 text-right">Net P&L</th>
                                        <th className="p-3 border-b border-gray-800 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="text-xs font-mono text-gray-300 divide-y divide-gray-800">
                                    {(Array.isArray(trades) ? trades : []).map((trade) => {
                                        const fees = trade.fees || 0;
                                        // Use backend netPnl if available, else fallback to gross pnl
                                        const netPnl = trade.netPnl !== undefined ? trade.netPnl : trade.pnl;
                                        const isWinTurnedLoss = trade.pnl > 0 && netPnl < 0;

                                        return (
                                            <tr key={trade._id} className="hover:bg-gray-800/30 transition-colors">
                                                <td className="p-3 text-gray-500">
                                                    <div className="flex items-center gap-2">
                                                        {new Date(trade.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        {trade.isDisciplineBreach && (
                                                            <div className="group/icon relative">
                                                                <Skull className="w-4 h-4 text-red-500/80 hover:text-red-500 cursor-help" />
                                                                <div className="absolute left-0 bottom-full mb-2 hidden group-hover/icon:block w-48 bg-black border border-red-500/50 rounded p-2 text-[10px] text-red-200 shadow-xl z-50">
                                                                    DISCIPLINE BREACH: Trade executed before Protocol completion.
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="p-3 font-bold text-white">{trade.symbol}</td>
                                                <td className="p-3">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-900/30 text-blue-200 border border-blue-800">
                                                        {trade.strategy || 'General'}
                                                    </span>
                                                </td>
                                                <td className={`p-3 ${trade.type === 'LONG' ? 'text-blue-400' : 'text-orange-400'}`}>
                                                    {trade.type}
                                                </td>
                                                <td className="p-3 text-gray-400">{trade.entry}</td>
                                                <td className="p-3 text-gray-400">{trade.exit}</td>
                                                <td className="p-3 text-gray-500 max-w-[150px] truncate" title={trade.notes}>
                                                    {trade.notes || '-'}
                                                </td>
                                                <td className={`p-3 text-right font-bold ${netPnl >= 0 ? 'text-emerald-400' : 'text-red-500'}`}
                                                    title={`Gross: $${trade.pnl.toFixed(2)} - Fees: $${fees.toFixed(2)}`}>
                                                    {netPnl > 0 ? '+' : ''}{Number(netPnl).toFixed(2)}
                                                    {isWinTurnedLoss && (
                                                        <span className="text-[9px] text-red-400 block font-normal opacity-80">
                                                            (Fees -${fees.toFixed(0)})
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-center flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => setEditingTrade(trade)}
                                                        className="text-neutral-500 hover:text-blue-400 transition-colors p-1"
                                                        title="Edit Trade"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteTrade(trade._id)}
                                                        className="text-neutral-500 hover:text-red-500 transition-colors p-1"
                                                        title="Delete Trade"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {Array.isArray(trades) && trades.length === 0 && (
                                        <tr>
                                            <td colSpan="8" className="p-8 text-center text-gray-600 italic">
                                                No trades executed this session.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* PROTOCOL MODAL */}
                <ProtocolModal
                    isOpen={isProtocolModalOpen}
                    onClose={() => setProtocolModalOpen(false)}
                    onUnlock={() => setIsSessionUnlocked(true)}
                    user={user}
                    isUnlocked={isSessionUnlocked}
                    onSuccess={checkStatus}
                    preventClose={!isSessionUnlocked}
                />

                <WaitlistModal
                    isOpen={isWaitlistOpen}
                    onClose={() => setIsWaitlistOpen(false)}
                />
            </main>

            {/* Onboarding Tour */}
            {showOnboarding && (
                <OnboardingTour
                    user={user}
                    isSessionUnlocked={isSessionUnlocked}
                    onUpdate={onUpdate}
                    onComplete={() => setShowOnboarding(false)}
                />
            )}
        </div>
    );
};

export default Dashboard;
