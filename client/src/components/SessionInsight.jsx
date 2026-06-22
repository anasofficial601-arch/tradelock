import React, { useMemo, useEffect, useRef, useState } from 'react';
import { Brain, TrendingUp, TrendingDown, Coffee, Target, AlertTriangle, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { motion, AnimatePresence } from 'framer-motion';

const SessionInsight = ({ dailyPnl, tradeCount, trades, currency, user }) => {
    const hasBeenNegative = useRef(false);
    const [adviceKey, setAdviceKey] = useState(0);

    // Track "Clawback" state
    useEffect(() => {
        if (dailyPnl < 0) {
            hasBeenNegative.current = true;
        }
    }, [dailyPnl]);

    // 1. Advice & Mood Logic
    const { advice, mood, icon: AdviceIcon } = useMemo(() => {
        const now = new Date();
        const day = now.getDay(); // 0 = Sun, 6 = Sat
        const isWeekend = day === 0 || day === 6;

        if (isWeekend) {
            return {
                advice: 'Market is closed. Rest is a part of the strategy. Review your week, fix one mistake, and spend time away from the screen.',
                mood: 'weekend',
                icon: Coffee
            };
        }

        if (tradeCount > 6) {
            return {
                advice: '7+ trades detected. You are over-clicking. Your edge is likely fading. Stop and breathe.',
                mood: 'warning',
                icon: AlertTriangle
            };
        }

        const maxLoss = user?.maxDailyLoss || 0;
        if (maxLoss > 0 && dailyPnl > (maxLoss * 1.5)) {
            return {
                advice: 'Exceptional session. You have reached your goal. The hardest trade is the one you take when you are already satisfied. Walk away.',
                mood: 'goal',
                icon: Target
            };
        }

        if (hasBeenNegative.current && dailyPnl > 0) {
            return {
                advice: "Great job clawing back to Green. Don't let ego turn this into a red finish. Consider closing the session early.",
                mood: 'goal',
                icon: ShieldCheck
            };
        }

        if (dailyPnl > 0) {
            return {
                advice: 'You are Green. Protect your capital. Do not give it back.',
                mood: 'good',
                icon: TrendingUp
            };
        }

        if (dailyPnl < 0) {
            return {
                advice: 'Drawdown detected. Reduce size and wait for high-probability setups.',
                mood: 'warning',
                icon: TrendingDown
            };
        }

        if (tradeCount === 0) {
            return {
                advice: "Patience is a financial skill. Stalk the trade, don't chase it.",
                mood: 'neutral',
                icon: Brain
            };
        }

        return {
            advice: "Patience is a financial skill. Stalk the trade, don't chase it.",
            mood: 'neutral',
            icon: Brain
        };
    }, [dailyPnl, tradeCount, user?.maxDailyLoss]);

    // Trigger animation when advice changes
    useEffect(() => {
        setAdviceKey(prev => prev + 1);
    }, [advice]);

    // Mood Style Mapping
    const moodStyles = {
        neutral: 'from-gray-900 via-gray-900 to-gray-800 border-gray-700 text-indigo-300',
        weekend: 'from-slate-900 via-slate-900 to-slate-800 border-slate-700 text-slate-400',
        good: 'from-emerald-950/40 via-gray-900/60 to-emerald-900/20 border-emerald-500/30 text-emerald-400',
        goal: 'from-emerald-900/50 via-gray-900/70 to-yellow-900/20 border-yellow-500/30 text-yellow-400',
        warning: 'from-red-950/40 via-gray-900/60 to-red-900/20 border-red-500/30 text-red-400'
    };

    const currentStyle = moodStyles[mood] || moodStyles.neutral;

    // 2. Mini Stats Logic
    const stats = useMemo(() => {
        if (!trades || trades.length === 0) return null;
        const todayStr = new Date().toDateString();
        const todaysTrades = trades.filter(t => new Date(t.date).toDateString() === todayStr);
        if (todaysTrades.length === 0) return null;

        const bestTrade = [...todaysTrades].sort((a, b) => b.netPnl - a.netPnl)[0];
        const worstTrade = [...todaysTrades].sort((a, b) => a.netPnl - b.netPnl)[0];

        return { best: bestTrade, worst: worstTrade };
    }, [trades]);

    return (
        <div id="tour-session-insight" className={`w-full max-w-full h-auto bg-gradient-to-br border-y sm:border rounded-none sm:rounded-xl p-5 shadow-2xl transition-all duration-700 flex flex-col gap-5 relative overflow-hidden group animate-in fade-in duration-1000 ${currentStyle}`}>

            {/* Background Flair */}
            <div className={`absolute top-0 right-0 w-48 h-48 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 opacity-30 ${mood === 'goal' ? 'bg-yellow-500' : mood === 'good' ? 'bg-emerald-500' : mood === 'warning' ? 'bg-red-500' : 'bg-indigo-500'}`}></div>

            {/* Main Advice Section */}
            <div className="flex gap-5 items-start z-10">
                <motion.div
                    key={mood}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`p-3.5 rounded-xl border shadow-lg ${currentStyle.split(' ')[currentStyle.split(' ').findIndex(c => c.startsWith('border-'))]} bg-black/40`}
                >
                    <AdviceIcon className="w-7 h-7 drop-shadow-glow" />
                </motion.div>

                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-60">AI Co-Pilot</span>
                        {mood === 'goal' && <span className="animate-pulse flex h-1.5 w-1.5 rounded-full bg-yellow-400"></span>}
                    </div>

                    <div className="relative min-h-[3rem]">
                        <AnimatePresence mode="wait">
                            <motion.h3
                                key={adviceKey}
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -5 }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                                className="text-lg md:text-xl font-bold text-white leading-tight"
                            >
                                {advice}
                            </motion.h3>
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Divider & Mini Stats */}
            {stats && (stats.best || stats.worst) && (
                <div className="pt-4 border-t border-white/5 z-10">
                    <div className="grid grid-cols-2 gap-6">
                        {/* Best Trade */}
                        {stats.best && stats.best.netPnl > 0 && (
                            <div className="flex flex-col group/stat">
                                <span className="text-[10px] uppercase tracking-widest text-gray-500 flex items-center gap-1.5 mb-1">
                                    <TrendingUp className="w-3 h-3 text-emerald-400" /> Best Take
                                </span>
                                <div className="flex items-baseline gap-2">
                                    <span className="font-bold text-gray-200 text-sm group-hover/stat:text-white transition-colors">{stats.best.symbol}</span>
                                    <span className="font-mono text-emerald-400 text-sm">+{formatCurrency(stats.best.netPnl, currency)}</span>
                                </div>
                            </div>
                        )}

                        {/* Worst Trade */}
                        {stats.worst && stats.worst.netPnl < 0 && (
                            <div className="flex flex-col group/stat">
                                <span className="text-[10px] uppercase tracking-widest text-gray-500 flex items-center gap-1.5 mb-1">
                                    <TrendingDown className="w-3 h-3 text-red-400" /> Deepest Draw
                                </span>
                                <div className="flex items-baseline gap-2">
                                    <span className="font-bold text-gray-200 text-sm group-hover/stat:text-white transition-colors">{stats.worst.symbol}</span>
                                    <span className="font-mono text-red-500 text-sm">{formatCurrency(stats.worst.netPnl, currency)}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SessionInsight;
