import { useState, useEffect } from 'react';
import { X, Rocket, Sparkles, CheckCircle, AlertCircle, Loader2, User, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../firebase';
import api from '../api';

const WaitlistModal = ({ isOpen, onClose, user }) => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('idle');
    const [message, setMessage] = useState('');
    const [detectedUser, setDetectedUser] = useState(null);

    useEffect(() => {
        if (isOpen) {
            // Prioritize prop user, then fallback to firebase auth current user
            const currentUser = user || auth.currentUser;

            if (currentUser?.email) {
                setEmail(currentUser.email);
                setDetectedUser(currentUser);
            } else {
                setDetectedUser(null);
                setEmail('');
            }
        }

        if (!isOpen) {
            setStatus('idle');
            setMessage('');
            if (!user?.email && !auth.currentUser?.email) setEmail('');
        }
    }, [isOpen, user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setMessage('');

        const targetUser = user || auth.currentUser;

        try {
            await api.post('/waitlist/join', {
                email,
                userId: targetUser ? (targetUser._id || targetUser.uid) : undefined
            });
            setStatus('success');
        } catch (err) {
            console.error(err);
            setStatus('error');
            setMessage(err.response?.data?.message || 'Failed to join waitlist. Please try again.');
        }
    };

    const isAutoFilled = detectedUser && email === detectedUser.email;

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-md bg-stone-900 border border-indigo-500/30 rounded-2xl shadow-2xl overflow-hidden"
                >
                    {/* Decorative gradient blob */}
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1 text-stone-500 hover:text-white transition-colors z-10"
                    >
                        <X size={20} />
                    </button>

                    <div className="p-8 relative z-0">
                        {status === 'success' ? (
                            <div className="text-center py-6">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4"
                                >
                                    <CheckCircle size={32} />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-white mb-2">You're on the list!</h3>
                                <p className="text-stone-400">
                                    We've reserved your spot. We will notify you at <span className="text-emerald-400 font-mono">{email}</span> as soon as a spot opens up.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="text-center mb-6">
                                    <div className="w-16 h-16 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-500/20 shadow-[0_0_15px_-3px_rgba(99,102,241,0.3)]">
                                        <Rocket size={32} />
                                    </div>
                                    <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-stone-400">
                                        Pro Access is Invite-Only
                                    </h2>
                                    <p className="text-stone-400 text-sm mt-2 leading-relaxed">
                                        Tradelock Pro is currently full. Join the waitlist to secure your spot when we open the next batch.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label htmlFor="waitlist-email" className="sr-only">Email Address</label>
                                        <div className="relative">
                                            <input
                                                id="waitlist-email"
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="Enter your email address"
                                                required
                                                disabled={status === 'loading'}
                                                readOnly={isAutoFilled}
                                                className={`w-full border rounded-xl px-4 py-3 text-stone-200 placeholder-stone-600 focus:outline-none transition-all font-mono text-sm ${isAutoFilled
                                                        ? 'bg-emerald-950/30 border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 cursor-not-allowed'
                                                        : 'bg-black/50 border-stone-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                                                    }`}
                                            />
                                            {isAutoFilled && (
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500">
                                                    <CheckCircle size={18} />
                                                </div>
                                            )}
                                        </div>
                                        {isAutoFilled && (
                                            <p className="text-xs text-emerald-400/80 mt-2 flex items-center gap-1.5 ml-1">
                                                <User size={12} />
                                                Joining as <span className="font-semibold">{detectedUser.email}</span>
                                            </p>
                                        )}
                                    </div>

                                    {status === 'error' && (
                                        <div className="p-3 rounded-lg bg-red-900/20 border border-red-500/20 flex items-start gap-2 text-red-400 text-xs">
                                            <AlertCircle size={14} className="mt-0.5 shrink-0" />
                                            <span>{message}</span>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={status === 'loading'}
                                        className={`w-full py-3.5 rounded-xl text-white font-bold text-sm tracking-wide shadow-lg transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${isAutoFilled
                                                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/25'
                                                : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-indigo-500/25'
                                            }`}
                                    >
                                        {status === 'loading' ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Joining...
                                            </>
                                        ) : (
                                            <>
                                                {isAutoFilled ? <CheckCircle size={18} /> : <Sparkles size={18} />}
                                                {isAutoFilled ? "Confirm & Join Waitlist" : "Join Waitlist"}
                                            </>
                                        )}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default WaitlistModal;
