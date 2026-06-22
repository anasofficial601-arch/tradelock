import { useState, useEffect } from 'react';
import { X, MessageSquare, Loader2, CheckCircle, AlertCircle, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../firebase';
import api from '../api';

const FeedbackModal = ({ isOpen, onClose, user }) => {
    const [type, setType] = useState('Bug 🐛');
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState('idle');
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (isOpen) {
            // Reset state when opening
            setStatus('idle');
            setMessage('');
            setType('Bug 🐛');
            setErrorMsg('');
        }
    }, [isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('Feedback User State:', user);

        if (!message.trim()) {
            setErrorMsg('Please tell us a bit more before sending.');
            return;
        }

        setStatus('loading');
        setErrorMsg('');

        try {
            await api.post('/feedback', { type, message });
            setStatus('success');
            // Auto close after 2 seconds on success? Or let user close.
            // Let's keep it open to show the "Thank You" message until they close.
        } catch (err) {
            console.error(err);
            setStatus('error');
            setErrorMsg(err.response?.data?.message || "Server Error: Route not found");
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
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
                    className="relative w-full max-w-md bg-stone-900 border border-emerald-500/20 rounded-2xl shadow-2xl overflow-hidden"
                >
                    {/* Decorative Background Elements */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-cyan-500" />
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1 text-stone-500 hover:text-white transition-colors z-10"
                    >
                        <X size={20} />
                    </button>

                    <div className="p-8 relative z-0">
                        {status === 'success' ? (
                            <div className="text-center py-8">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4"
                                >
                                    <CheckCircle size={32} />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-white mb-2">Feedback Sent!</h3>
                                <p className="text-stone-400 mb-6">
                                    Thank you for your feedback! Our team will review this and get back to you at <span className="text-emerald-400 font-mono">{user?.email || auth.currentUser?.email}</span> from support@tradelockos.com.
                                </p>
                                <button
                                    onClick={onClose}
                                    className="px-6 py-2 bg-stone-800 hover:bg-stone-700 text-white rounded-lg transition-colors font-medium border border-stone-700"
                                >
                                    Close
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="mb-6">
                                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                        <MessageSquare className="w-6 h-6 text-emerald-400" />
                                        Send Feedback
                                    </h2>
                                    <p className="text-stone-400 text-sm mt-1">
                                        Found a bug? Have a feature idea? Let us know.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {/* Type Selector */}
                                    <div>
                                        <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">
                                            Feedback Type
                                        </label>
                                        <div className="relative">
                                            <select
                                                value={type}
                                                onChange={(e) => setType(e.target.value)}
                                                className="w-full bg-stone-950/50 border border-stone-800 text-stone-200 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all cursor-pointer"
                                            >
                                                <option>Bug 🐛</option>
                                                <option>Feature Request 🚀</option>
                                                <option>General 💬</option>
                                            </select>
                                            {/* Custom Arrow */}
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-stone-500">
                                                <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Message Textarea */}
                                    <div>
                                        <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">
                                            Your ID / Message
                                        </label>
                                        <textarea
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            placeholder="Tell us more... (Your feedback helps us build the best version of Tradelock)"
                                            rows={5}
                                            required
                                            className="w-full bg-stone-950/50 border border-stone-800 text-stone-200 rounded-xl px-4 py-3 placeholder-stone-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none"
                                        />
                                    </div>

                                    {/* Error Message */}
                                    {status === 'error' && (
                                        <div className="p-3 rounded-lg bg-red-900/20 border border-red-500/20 flex items-start gap-2 text-red-400 text-xs">
                                            <AlertCircle size={14} className="mt-0.5 shrink-0" />
                                            <span>{errorMsg}</span>
                                        </div>
                                    )}

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={status === 'loading'}
                                        className="w-full py-3.5 rounded-xl text-white font-bold text-sm tracking-wide shadow-lg transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/20"
                                    >
                                        {status === 'loading' ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                <Send size={18} />
                                                Submit Feedback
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

export default FeedbackModal;
