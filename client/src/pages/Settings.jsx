import { useState, useEffect } from 'react';
import { signOut } from "firebase/auth";
import { User, ShieldAlert, LogOut, Trash2, Settings as SettingsIcon, AlertTriangle, Crown, Rocket, Key } from 'lucide-react';
import { auth } from "../firebase";
import api from '../api';
import Sidebar from '../components/Sidebar';
import WaitlistModal from '../components/WaitlistModal';

import DeleteConfirmModal from '../components/DeleteConfirmModal';
import FeedbackModal from '../components/FeedbackModal';

const Settings = ({ user, onUpdate }) => {

    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    // Construct local state for smooth typing
    const [localMaxLoss, setLocalMaxLoss] = useState(user?.maxDailyLoss || '');
    const [loading, setLoading] = useState(false);
    const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
    const [showBetaInput, setShowBetaInput] = useState(false);
    const [betaCode, setBetaCode] = useState('');

    const handleRedeemBeta = async () => {
        if (!betaCode) return;
        try {
            const res = await api.post('/users/redeem-beta', { betaCode });
            alert(" Welcome to the Pro Team! Beta access unlocked.");
            if (onUpdate) onUpdate(res.data);
            setShowBetaInput(false);
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Invalid Beta Code");
        }
    };

    // Sync from prop only if we haven't touched it (or on mount/update from source)
    useEffect(() => {
        if (user?.maxDailyLoss !== undefined) {
            // Only update if the prop value is different from local state (numerically)
            // and we are not currently editing (which we can't easily know, but assume prop update is authority)
            // However, to avoid fighting, we only update if local is empty OR if prop changed significantly.
            // Simple fallback: just set it. If user is typing, prop shouldn't change.
            setLocalMaxLoss(user.maxDailyLoss);
        }
    }, [user?.maxDailyLoss]);

    const handleSaveLoss = async (val) => {
        try {
            // Only save if valid number
            const numVal = parseFloat(val);
            if (isNaN(numVal)) return;

            const res = await api.put('/users/me', { maxDailyLoss: numVal });

            // Update parent state immediately
            if (onUpdate) {
                onUpdate(res.data);
            }

            // Provide visual feedback
            // alert(`Risk Limit Saved: ${user?.currency === 'INR' ? '₹' : '$'}${numVal}`); // Removing alert as immediate update is better feedback, or keep it subtle.
            // User complained about refresh needed, so visual update is key.
            // Let's keep a subtle console log or stick to the UI updating itself if it was rendered there (it's in the input).
            // The input has local state so it stays. 
            // Maybe show a temporary "Saved!" text or toast? 
            // For now, removing the annoying alert if the update works is cleaner, or simpler "Saved" log.
            console.log("Risk Limit Updated Locally");
        } catch (err) {
            console.error("Failed to save risk limit", err);
            alert("Failed to save. Check console.");
        }
    };

    const handleResetData = () => {
        setIsDeleteModalOpen(true);
    };

    const confirmReset = async () => {
        setIsResetting(true);
        try {
            await api.delete('/trades/reset');
            // Slight delay to show success state if needed, or just reload
            window.location.reload();
        } catch (err) {
            console.error("Failed to reset data", err);
            alert("Failed to reset data. Please check connection.");
            setIsResetting(false);
            setIsDeleteModalOpen(false);
        }
    };


    return (
        <div className="flex h-screen bg-black text-white overflow-hidden font-sans selection:bg-emerald-500/30">
            <Sidebar onLogout={handleLogout} user={user} />

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative ml-0 lg:ml-20 pb-20 lg:pb-0">

                {/* HEADER */}
                <div className="w-full py-4 px-4 sm:px-6 border-b border-gray-800 bg-gray-900/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                    <div className="flex items-center gap-3 sm:gap-4">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 hidden sm:block">
                            <SettingsIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold tracking-wide text-white">SYSTEM PREFERENCES</h1>
                            <p className="text-[10px] sm:text-xs text-gray-500 font-mono sm:hidden uppercase tracking-widest">Account Configuration</p>
                        </div>
                    </div>
                </div>

                {/* CONTENT CONTAINER */}
                <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-8 max-w-4xl mx-auto w-full">

                    {/* PROFILE CARD */}
                    <section className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl">
                        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6 pb-2 border-b border-gray-800">
                            User Profile
                        </h2>

                        <div className="flex flex-col sm:flex-row items-center gap-6">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 flex-shrink-0">
                                <User className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-400" />
                            </div>

                            <div className="space-y-1 w-full text-center sm:text-left">
                                <div className="text-[10px] sm:text-xs text-gray-500 uppercase font-mono">Email Address</div>
                                <div className="text-base sm:text-lg font-medium text-white break-all">{user?.email}</div>

                                <div className="text-[10px] sm:text-xs text-gray-500 uppercase font-mono mt-3">User ID</div>
                                <div className="text-[10px] sm:text-xs font-mono text-gray-400 bg-gray-950 p-2 rounded border border-gray-800 truncate">
                                    {user?.uid}
                                </div>
                            </div>
                        </div>

                        {/* Currency Preference */}
                        <div className="mt-8 pt-6 border-t border-gray-800">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-sm font-bold text-white mb-1">Preferred Currency</h3>
                                    <p className="text-xs text-gray-500">Global formatting for monetary values.</p>
                                </div>
                                <select
                                    value={user?.currency || 'USD'}
                                    onChange={async (e) => {
                                        try {
                                            const newCurrency = e.target.value;
                                            await api.put('/users/me', { currency: newCurrency });
                                            alert(`Currency updated to ${newCurrency}. Please refresh to see changes.`);
                                        } catch (err) {
                                            console.error("Failed to update currency", err);
                                            alert("Failed to update currency.");
                                        }
                                    }}
                                    className="bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none w-full sm:w-auto"
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="INR">INR (₹)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                </select>
                            </div>
                        </div>
                    </section>




                    {/* MEMBERSHIP PLAN */}
                    <section className="bg-gray-900 border border-emerald-500/30 rounded-xl p-6 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>

                        <h2 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-6 pb-2 border-b border-emerald-500/20 flex items-center gap-2">
                            <Crown className="w-4 h-4" />
                            Membership Plan
                        </h2>

                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                        Current Plan:
                                        {user?.plan === 'pro' ? (
                                            <span className="text-emerald-400">Disciplined Pro 🛡️</span>
                                        ) : (
                                            <span className="text-gray-400">Rookie (Free)</span>
                                        )}
                                    </h3>
                                    <p className="text-sm text-gray-500 mt-2 max-w-lg">
                                        {user?.plan === 'pro'
                                            ? `Your next billing date is ${new Date(new Date().setDate(new Date().getDate() + 30)).toLocaleDateString()}. Thank you for being a disciplined trader.`
                                            : "You are limited to 50 trades/month. Upgrade to unlock the Kill Switch, Unlimited Trades, and Advanced Analytics."}
                                    </p>
                                </div>

                                {user?.plan === 'pro' ? (
                                    <button
                                        className="w-full sm:w-auto px-6 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 rounded-lg text-sm font-medium transition-all"
                                    >
                                        Manage Subscription
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setIsWaitlistOpen(true)}
                                        className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)] text-slate-950 font-bold rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                                    >
                                        <Rocket className="w-4 h-4" />
                                        Upgrade to Pro 🚀
                                    </button>
                                )}
                            </div>

                            {/* Beta Redeem Link */}
                            {user?.plan !== 'pro' && (
                                <div className="pt-4 border-t border-gray-800/50">
                                    {!showBetaInput ? (
                                        <button
                                            onClick={() => setShowBetaInput(true)}
                                            className="text-xs text-gray-500 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                                        >
                                            <Key className="w-3 h-3" />
                                            Have a Beta Access Code?
                                        </button>
                                    ) : (
                                        <div className="flex flex-col sm:flex-row items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <input
                                                type="text"
                                                placeholder="Enter Secret Code"
                                                value={betaCode}
                                                onChange={(e) => setBetaCode(e.target.value)}
                                                className="bg-gray-950 border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none w-full sm:w-48 font-mono"
                                            />
                                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                                <button
                                                    onClick={handleRedeemBeta}
                                                    className="flex-1 sm:flex-none px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium transition-all"
                                                >
                                                    Redeem
                                                </button>
                                                <button
                                                    onClick={() => setShowBetaInput(false)}
                                                    className="flex-1 sm:flex-none text-gray-600 hover:text-gray-400 text-xs px-2"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>


                    {/* RISK MANAGEMENT */}
                    <section className="bg-gray-900 border border-indigo-500/30 rounded-xl p-6 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>

                        <h2 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-6 pb-2 border-b border-indigo-500/20 flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4" />
                            Risk Management
                            {user?.plan === 'free' && (
                                <button
                                    onClick={() => setIsWaitlistOpen(true)}
                                    className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500 text-white shadow-lg shadow-indigo-500/50 animate-pulse hover:bg-indigo-400 transition-colors"
                                >
                                    PRO
                                </button>
                            )}
                        </h2>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-medium text-white">Max Daily Loss Limit</h3>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Automated Kill Switch trigger. Set to 0 to disable.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-500 font-mono self-center">
                                        {user?.currency === 'INR' ? '₹' : user?.currency === 'EUR' ? '€' : user?.currency === 'GBP' ? '£' : '$'}
                                    </span>
                                    <div className="relative group/lock">
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="0"
                                            value={localMaxLoss}
                                            onChange={(e) => setLocalMaxLoss(e.target.value)}
                                            onBlur={(e) => handleSaveLoss(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    handleSaveLoss(e.currentTarget.value);
                                                    e.currentTarget.blur();
                                                }
                                            }}
                                            disabled={user?.plan === 'free'}
                                            className={`bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-24 text-right focus:border-indigo-500 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${user?.plan === 'free' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        />
                                        {user?.plan === 'free' && (
                                            <div
                                                onClick={() => setIsWaitlistOpen(true)}
                                                className="absolute inset-0 cursor-pointer z-20"
                                            ></div>
                                        )}
                                        {user?.plan === 'free' && (
                                            <div className="absolute bottom-full right-0 mb-2 w-48 bg-black border border-indigo-500/50 p-2 rounded text-[10px] text-indigo-200 hidden group-hover/lock:block shadow-xl z-50">
                                                The Kill Switch is a Pro feature. Upgrade to protect your capital.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* DANGER ZONE */}
                    <section className="bg-gray-900 border border-red-500/30 rounded-xl p-6 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>

                        <h2 className="text-sm font-semibold text-red-500 uppercase tracking-wider mb-6 pb-2 border-b border-red-500/20 flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4" />
                            Danger Zone
                        </h2>

                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-red-950/10 border border-red-900/30 rounded-lg">
                                <div>
                                    <h3 className="font-medium text-red-200">Reset Account Data</h3>
                                    <p className="text-xs text-red-400/70 mt-1">Permanently delete all trade history and logs.</p>
                                </div>
                                <button
                                    onClick={handleResetData}
                                    className="w-full sm:w-auto px-4 py-2 bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-500/50 text-red-500 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    RESET DATA
                                </button>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gray-950 border border-gray-800 rounded-lg">
                                <div>
                                    <h3 className="font-medium text-gray-200">Sign Out</h3>
                                    <p className="text-xs text-gray-500 mt-1">End your current session securely.</p>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="w-full sm:w-auto px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* HELP & SUPPORT */}
                    <section className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl relative overflow-hidden">
                        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6 pb-2 border-b border-gray-800 flex items-center gap-2">
                            Help & Support
                        </h2>

                        <div className="space-y-4">
                            <p className="text-gray-300">Have a question or found a bug?</p>
                            <p className="text-sm text-gray-500">Contact our support team at <a href="mailto:support@tradelockos.com" className="text-emerald-400 hover:underline">support@tradelockos.com</a>.</p>
                            <button
                                onClick={() => setIsFeedbackOpen(true)}
                                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm font-medium transition-all"
                            >
                                Send Instant Feedback
                            </button>
                        </div>
                    </section>

                </div>
            </main >

            <WaitlistModal
                isOpen={isWaitlistOpen}
                onClose={() => setIsWaitlistOpen(false)}
                user={user}
            />

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmReset}
                title="Reset Account Data?"
                message="Are you sure? This action cannot be undone. All your trades, journal entries, and metrics will be permanently erased. Your user profile and plan will be preserved."
                confirmText="Delete Everything"
                isDeleting={isResetting}
            />

            <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} user={user} />
        </div >
    );
};

export default Settings;
