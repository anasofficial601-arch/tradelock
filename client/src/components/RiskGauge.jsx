import React, { useMemo } from 'react';
import { ShieldAlert, TrendingUp, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const RiskGauge = ({ user, currentPnl, openWaitlist }) => {
    // Extract user details (safely handle undefined)
    const { plan, maxDailyLoss, currency } = user || {};
    const navigate = useNavigate();

    // Formatting currency
    const formatMoney = (val) => {
        const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
        return `${symbol}${Math.abs(val).toFixed(2)}`;
    };

    // TEASER STATE: Free Plan (Default Secure: Show if NOT Pro)
    if (plan !== 'pro') {
        return (
            <div
                onClick={openWaitlist}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-4 shadow-lg mb-6 relative group overflow-hidden cursor-pointer"
            >
                {/* BLURRED CONTENT */}
                <div className="filter blur-[6px] opacity-50 select-none pointer-events-none transition-all duration-300">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                            <span className="text-sm font-medium text-neutral-300">Profit Cushion</span>
                        </div>
                        <div className="text-sm font-mono font-bold text-white">
                            $500.00 <span className="text-neutral-500 font-sans font-normal text-xs ml-1">Left</span>
                        </div>
                    </div>
                    {/* Dummy Bar */}
                    <div className="w-full bg-neutral-800 h-3 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 w-full" />
                    </div>
                </div>

                {/* OVERLAY */}
                <div className="absolute inset-0 flex items-center justify-center z-10 transition-colors duration-300 hover:bg-neutral-800/10">
                    <div className="bg-neutral-950/80 border border-neutral-700/50 backdrop-blur-sm px-4 py-2 rounded-lg flex items-center gap-2 shadow-xl hover:scale-105 transition-transform">
                        <Lock className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold text-neutral-300 uppercase tracking-widest">
                            Daily Loss Limit (PRO)
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    // REGULAR STATE: Pro Plan
    // If no limit set (0), show DISABLED state (Click to Configure)
    if (!maxDailyLoss || maxDailyLoss === 0) {
        return (
            <div
                onClick={() => navigate('/settings')}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-4 shadow-lg mb-6 relative group cursor-pointer hover:border-neutral-700 transition-colors"
            >
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-slate-500" />
                        <span className="text-sm font-medium text-slate-400">Risk Protocol</span>
                    </div>
                    <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                        Disabled
                    </div>
                </div>

                {/* Disabled Bar */}
                <div className="w-full bg-neutral-800 h-3 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-700 w-full" />
                </div>

                <div className="mt-2 text-center text-[10px] text-slate-500 group-hover:text-slate-400 transition-colors">
                    Click to configure Daily Loss Limit
                </div>
            </div>
        );
    }

    const { percentUsed, colorClass, statusText, isSafeMode } = useMemo(() => {
        if (currentPnl >= 0) {
            return {
                percentUsed: 100, // Full bar
                colorClass: 'bg-emerald-500',
                statusText: 'Building Cushion',
                isSafeMode: true
            };
        }

        // PnL is negative, calculate risk usage
        // usage = (Abs(Loss) / MaxLoss) * 100
        const usage = (Math.abs(currentPnl) / maxDailyLoss) * 100;

        // Clamp for visuals
        const clampedUsage = Math.min(Math.max(usage, 0), 100);

        let color = 'bg-yellow-500';
        let text = 'Caution';

        if (usage >= 100) {
            color = 'bg-red-950'; // Dark Red/Black for locked
            text = 'LOCKED';
        } else if (usage >= 80) {
            color = 'bg-red-600';
            text = 'Critical';
        } else if (usage >= 50) {
            color = 'bg-orange-500';
            text = 'Warning';
        }

        return {
            percentUsed: clampedUsage,
            colorClass: color,
            statusText: text,
            isSafeMode: false
        };
    }, [currentPnl, maxDailyLoss]);

    // Calculate remaining risk allowance
    const gapToLimit = maxDailyLoss + currentPnl;

    return (
        <div id="tour-risk-gauge" className="w-full max-w-full bg-gray-900 border-y sm:border border-gray-800 rounded-none sm:rounded-xl p-5 shadow-lg flex flex-col relative overflow-hidden group">
            {/* Tooltip hint */}
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-neutral-500">
                Limit: {formatMoney(maxDailyLoss)}
            </div>

            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    {isSafeMode ? (
                        <TrendingUp className="w-4 h-4 text-emerald-500" />
                    ) : (
                        <ShieldAlert className={`w-4 h-4 ${percentUsed >= 80 ? 'text-red-500' : 'text-neutral-400'}`} />
                    )}
                    <span className="text-sm font-medium text-neutral-300">
                        {isSafeMode ? 'Profit Cushion' : 'Distance to Kill Switch'}
                    </span>
                </div>
                <div className="text-sm font-mono font-bold text-white">
                    {formatMoney(gapToLimit)} <span className="text-neutral-500 font-sans font-normal text-xs ml-1">Left</span>
                </div>
            </div>

            {/* Progress Bar Container */}
            <div className="w-full bg-neutral-800 h-3 rounded-full overflow-hidden relative">
                {/* Visual Bar */}
                <div
                    className={`h-full transition-all duration-500 ease-out ${colorClass} ${percentUsed >= 100 ? 'animate-pulse' : ''}`}
                    style={{ width: `${percentUsed}%` }}
                />
            </div>

            {/* Status Labels */}
            <div className="flex justify-between mt-1.5">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isSafeMode ? 'text-emerald-500' : 'text-neutral-500'}`}>
                    {statusText}
                </span>
                {!isSafeMode && (
                    <span className="text-[10px] text-neutral-500">
                        {Math.floor(percentUsed)}% Used
                    </span>
                )}
            </div>
        </div>
    );
};

export default RiskGauge;
